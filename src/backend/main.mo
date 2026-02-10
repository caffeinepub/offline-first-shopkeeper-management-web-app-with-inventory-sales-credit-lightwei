import Map "mo:core/Map";
import Set "mo:core/Set";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Iter "mo:core/Iter";
import Array "mo:core/Array";
import Int "mo:core/Int";



actor {
  type Category = {
    id : Nat;
    name : Text;
  };

  type Product = {
    id : Nat;
    name : Text;
    categoryId : Nat;
    costPrice : Nat;
    sellingPrice : Nat;
    stockQuantity : Nat;
    purchaseDates : List.List<Time.Time>;
    supplier : ?Text;
  };

  module Product {
    public func toView(product : Product) : ProductView {
      {
        id = product.id;
        name = product.name;
        categoryId = product.categoryId;
        costPrice = product.costPrice;
        sellingPrice = product.sellingPrice;
        stockQuantity = product.stockQuantity;
        purchaseDates = product.purchaseDates.toArray();
        supplier = product.supplier;
      };
    };
  };

  type ProductView = {
    id : Nat;
    name : Text;
    categoryId : Nat;
    costPrice : Nat;
    sellingPrice : Nat;
    stockQuantity : Nat;
    purchaseDates : [Time.Time];
    supplier : ?Text;
  };

  type SaleItem = {
    productId : Nat;
    quantity : Nat;
    unitPrice : Nat;
    totalPrice : Nat;
  };

  type Sale = {
    id : Nat;
    items : List.List<SaleItem>;
    paymentMode : PaymentMode;
    totalAmount : Nat;
    paymentStatus : PaymentStatus;
    customer : ?Nat;
    timestamp : Time.Time;
  };

  type PaymentMode = {
    #cash;
    #upi;
    #credit;
  };

  type PaymentStatus = {
    #paid;
    #partial;
    #credit;
  };

  type Customer = {
    id : Nat;
    name : Text;
    phone : ?Text;
    creditTaken : Nat;
    totalPaid : Nat;
    outstandingAmount : Nat;
    avgRepaymentDelay : Nat;
    riskScore : Nat;
    riskCategory : RiskCategory;
  };

  type CreditPayment = {
    saleId : Nat;
    amount : Nat;
    timestamp : Time.Time;
  };

  type RiskCategory = {
    #low;
    #medium;
    #high;
  };

  public type UserProfile = {
    name : Text;
    role : Text;
  };

  public type CategoryBreakdown = {
    categoryId : Nat;
    categoryName : Text;
    totalAmount : Nat;
    hourlyBreakdown : [(Nat, Nat)];
  };

  public type DashboardSalesMetrics = {
    totalSales : Nat;
    lastSaleTimestamp : ?Time.Time;
    categoryBreakdown : [CategoryBreakdown];
  };

  let categories = Map.empty<Nat, Category>();
  let products = Map.empty<Nat, Product>();
  let sales = Map.empty<Nat, Sale>();
  let customers = Map.empty<Nat, Customer>();
  let creditPayments = Map.empty<Nat, CreditPayment>();
  let customerSales = Map.empty<Nat, Set.Set<Nat>>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  var nextCategoryId = 1;
  var nextProductId = 1;
  var nextSaleId = 1;
  var nextCustomerId = 1;

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  func requireUserRole(caller : Principal) : () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Login required for this action");
    };
  };

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    requireUserRole(caller);
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    requireUserRole(caller);
    userProfiles.add(caller, profile);
  };

  public shared ({ caller }) func createCategory(name : Text) : async Nat {
    requireUserRole(caller);
    let id = nextCategoryId;
    let category = { id; name };
    categories.add(id, category);
    nextCategoryId += 1;
    id;
  };

  public shared ({ caller }) func updateCategory(id : Nat, name : Text) : async () {
    requireUserRole(caller);
    switch (categories.get(id)) {
      case (?_) {
        let category = { id; name };
        categories.add(id, category);
      };
      case (null) { Runtime.trap("Category not found") };
    };
  };

  public shared ({ caller }) func deleteCategory(id : Nat) : async () {
    requireUserRole(caller);
    categories.remove(id);
  };

  public shared ({ caller }) func createProduct(
    name : Text,
    categoryId : Nat,
    costPrice : Nat,
    sellingPrice : Nat,
    initialQuantity : Nat,
    supplier : ?Text,
  ) : async Nat {
    requireUserRole(caller);
    let id = nextProductId;
    let product = {
      id;
      name;
      categoryId;
      costPrice;
      sellingPrice;
      stockQuantity = initialQuantity;
      purchaseDates = List.empty<Time.Time>();
      supplier;
    };
    products.add(id, product);
    nextProductId += 1;
    id;
  };

  public shared ({ caller }) func updateProduct(
    id : Nat,
    name : Text,
    categoryId : Nat,
    costPrice : Nat,
    sellingPrice : Nat,
    supplier : ?Text,
  ) : async () {
    requireUserRole(caller);
    switch (products.get(id)) {
      case (?product) {
        let updatedProduct = {
          id;
          name;
          categoryId;
          costPrice;
          sellingPrice;
          stockQuantity = product.stockQuantity;
          purchaseDates = product.purchaseDates;
          supplier;
        };
        products.add(id, updatedProduct);
      };
      case (null) { Runtime.trap("Product not found") };
    };
  };

  public shared ({ caller }) func deleteProduct(id : Nat) : async () {
    requireUserRole(caller);
    products.remove(id);
  };

  public shared ({ caller }) func addStock(productId : Nat, quantity : Nat) : async () {
    requireUserRole(caller);
    switch (products.get(productId)) {
      case (?product) {
        let updatedProduct = {
          id = product.id;
          name = product.name;
          categoryId = product.categoryId;
          costPrice = product.costPrice;
          sellingPrice = product.sellingPrice;
          stockQuantity = product.stockQuantity + quantity;
          purchaseDates = product.purchaseDates;
          supplier = product.supplier;
        };
        products.add(productId, updatedProduct);
      };
      case (null) { Runtime.trap("Product not found") };
    };
  };

  public shared ({ caller }) func recordSale(
    items : [(Nat, Nat)],
    paymentMode : PaymentMode,
    customerId : ?Nat,
  ) : async Nat {
    requireUserRole(caller);
    let saleItems = List.empty<SaleItem>();
    var totalAmount = 0;

    for ((productId, quantity) in items.values()) {
      switch (products.get(productId)) {
        case (?product) {
          if (product.stockQuantity < quantity) {
            Runtime.trap("Insufficient stock for product " # product.name);
          };
          let saleItem = {
            productId;
            quantity;
            unitPrice = product.sellingPrice;
            totalPrice = product.sellingPrice * quantity;
          };
          saleItems.add(saleItem);
          totalAmount += saleItem.totalPrice;
          let updatedProduct = {
            id = product.id;
            name = product.name;
            categoryId = product.categoryId;
            costPrice = product.costPrice;
            sellingPrice = product.sellingPrice;
            stockQuantity = product.stockQuantity - quantity;
            purchaseDates = product.purchaseDates;
            supplier = product.supplier;
          };
          products.add(productId, updatedProduct);
        };
        case (null) { Runtime.trap("Product not found") };
      };
    };

    let paymentStatus : PaymentStatus = switch (paymentMode) {
      case (#credit) { #credit };
      case (_) { #paid };
    };

    if (paymentStatus == #credit) {
      switch (customerId) {
        case (?id) {
          switch (customers.get(id)) {
            case (?customer) {
              let updatedCustomer = {
                id = customer.id;
                name = customer.name;
                phone = customer.phone;
                creditTaken = customer.creditTaken + totalAmount;
                totalPaid = customer.totalPaid;
                outstandingAmount = customer.outstandingAmount + totalAmount;
                avgRepaymentDelay = customer.avgRepaymentDelay;
                riskScore = customer.riskScore;
                riskCategory = customer.riskCategory;
              };
              customers.add(id, updatedCustomer);
              let customerSaleIds = customerSales.get(id);
              switch (customerSaleIds) {
                case (?saleIds) { saleIds.add(nextSaleId) };
                case (null) {
                  let newSet = Set.singleton<Nat>(nextSaleId);
                  customerSales.add(id, newSet);
                };
              };
            };
            case (null) { Runtime.trap("Customer not found") };
          };
        };
        case (null) { Runtime.trap("Customer ID is required for credit sales") };
      };
    };

    let sale = {
      id = nextSaleId;
      items = saleItems;
      paymentMode;
      totalAmount;
      paymentStatus;
      customer = customerId;
      timestamp = Time.now();
    };
    sales.add(nextSaleId, sale);

    nextSaleId += 1;
    sale.id;
  };

  public shared ({ caller }) func recordPartialPayment(saleId : Nat, amount : Nat) : async () {
    requireUserRole(caller);
    switch (sales.get(saleId)) {
      case (?sale) {
        let payment = {
          saleId;
          amount;
          timestamp = Time.now();
        };
        creditPayments.add(saleId, payment);
        let totalPaid = getTotalPartialPaid(saleId);

        let updatedSale = {
          id = sale.id;
          items = sale.items;
          paymentMode = sale.paymentMode;
          totalAmount = sale.totalAmount;
          paymentStatus = if (totalPaid >= sale.totalAmount) { #paid } else {
            #partial;
          };
          customer = sale.customer;
          timestamp = sale.timestamp;
        };
        sales.add(saleId, updatedSale);

        switch (sale.customer) {
          case (?customerId) {
            switch (customers.get(customerId)) {
              case (?customer) {
                let updatedCustomer = {
                  id = customer.id;
                  name = customer.name;
                  phone = customer.phone;
                  creditTaken = customer.creditTaken;
                  totalPaid = customer.totalPaid + amount;
                  outstandingAmount = if (totalPaid >= sale.totalAmount) {
                    customer.outstandingAmount - (sale.totalAmount - (totalPaid - amount));
                  } else {
                    customer.outstandingAmount - amount;
                  };
                  avgRepaymentDelay = customer.avgRepaymentDelay;
                  riskScore = customer.riskScore;
                  riskCategory = customer.riskCategory;
                };
                customers.add(customerId, updatedCustomer);
              };
              case (null) {};
            };
          };
          case (null) {};
        };
      };
      case (null) { Runtime.trap("Sale not found") };
    };
  };

  public shared ({ caller }) func createCustomer(name : Text, phone : ?Text) : async Nat {
    requireUserRole(caller);
    let id = nextCustomerId;
    let customer = {
      id;
      name;
      phone;
      creditTaken = 0;
      totalPaid = 0;
      outstandingAmount = 0;
      avgRepaymentDelay = 0;
      riskScore = 0;
      riskCategory = #low;
    };
    customers.add(id, customer);
    nextCustomerId += 1;
    id;
  };

  public shared ({ caller }) func updateCustomer(id : Nat, name : Text, phone : ?Text) : async () {
    requireUserRole(caller);
    switch (customers.get(id)) {
      case (?customer) {
        let updatedCustomer = {
          id = customer.id;
          name;
          phone;
          creditTaken = customer.creditTaken;
          totalPaid = customer.totalPaid;
          outstandingAmount = customer.outstandingAmount;
          avgRepaymentDelay = customer.avgRepaymentDelay;
          riskScore = customer.riskScore;
          riskCategory = customer.riskCategory;
        };
        customers.add(id, updatedCustomer);
      };
      case (null) { Runtime.trap("Customer not found") };
    };
  };

  public shared ({ caller }) func deleteCustomer(id : Nat) : async () {
    requireUserRole(caller);
    customers.remove(id);
  };

  public query ({ caller }) func getCategories() : async [Category] {
    requireUserRole(caller);
    categories.values().toArray();
  };

  public query ({ caller }) func getProductsByCategory(categoryId : Nat) : async [ProductView] {
    requireUserRole(caller);
    let filteredProducts = products.values().toArray().filter(
      func(product) { product.categoryId == categoryId }
    );
    filteredProducts.map(
      func(product) { Product.toView(product) }
    );
  };

  func getTotalPartialPaid(saleId : Nat) : Nat {
    let paymentsList = List.fromIter<CreditPayment>(creditPayments.values());
    var total = 0;
    for (payment in paymentsList.values()) {
      if (payment.saleId == saleId) {
        total += payment.amount;
      };
    };
    total;
  };

  public query ({ caller }) func getDashboardSalesMetrics() : async DashboardSalesMetrics {
    requireUserRole(caller);

    if (sales.isEmpty()) {
      return {
        totalSales = 0;
        lastSaleTimestamp = null;
        categoryBreakdown = [];
      };
    };

    let salesIter = sales.values();
    let salesList = salesIter.toArray();
    let sortedSales = salesList.sort(
      func(a, b) { Int.compare(a.timestamp, b.timestamp) }
    );
    let oldestTimestamp = sortedSales[0].timestamp;

    let totalSales = salesList.foldLeft(
      0,
      func(acc, sale) { acc + sale.totalAmount },
    );
    let lastSaleTimestamp = ?(salesList.foldLeft(
      salesList[0].timestamp,
      func(acc, sale) {
        if (sale.timestamp > acc) { sale.timestamp } else { acc };
      },
    ));

    let allCategories = categories.entries().toArray();

    let categoryBreakdown = allCategories.map(
      func((categoryId, category)) {
        let (hourlyBreakdown, totalAmount) = calculateHourlyBreakdown(
          categoryId,
          oldestTimestamp,
        );
        {
          categoryId;
          categoryName = category.name;
          totalAmount;
          hourlyBreakdown;
        };
      }
    );

    {
      totalSales;
      lastSaleTimestamp;
      categoryBreakdown;
    };
  };

  func calculateHourlyBreakdown(categoryId : Nat, startTimestamp : Time.Time) : ([(Nat, Nat)], Nat) {
    let salesIter = sales.values();
    var totalAmount = 0;
    let hourlyMap = Map.empty<Nat, Nat>();

    for (sale in salesIter) {
      let itemsIter = sale.items.values();
      for (item in itemsIter) {
        switch (products.get(item.productId)) {
          case (?product) {
            if (product.categoryId == categoryId) {
              totalAmount += item.totalPrice;
              let timeDiff = sale.timestamp - startTimestamp;
              let hourIndex = if (timeDiff >= 0) {
                let diffNat = Int.abs(timeDiff : Int) / (1_000_000_000 * 60 * 60);
                diffNat;
              } else { 0 };
              let currentTotal = switch (hourlyMap.get(hourIndex)) {
                case (?amount) { amount };
                case (null) { 0 };
              };
              hourlyMap.add(hourIndex, currentTotal + item.totalPrice);
            };
          };
          case (null) {};
        };
      };
    };

    (hourlyMap.toArray(), totalAmount);
  };
};
