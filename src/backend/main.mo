import Map "mo:core/Map";
import Set "mo:core/Set";
import Nat "mo:core/Nat";
import Time "mo:core/Time";
import List "mo:core/List";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Array "mo:core/Array";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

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

  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Category CRUD - Admin only
  public shared ({ caller }) func createCategory(name : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create categories");
    };
    let id = nextCategoryId;
    let category = { id; name };
    categories.add(id, category);
    nextCategoryId += 1;
    id;
  };

  public shared ({ caller }) func updateCategory(id : Nat, name : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update categories");
    };
    switch (categories.get(id)) {
      case (?_) {
        let category = { id; name };
        categories.add(id, category);
      };
      case (null) { Runtime.trap("Category not found") };
    };
  };

  public shared ({ caller }) func deleteCategory(id : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete categories");
    };
    categories.remove(id);
  };

  // Product CRUD - Admin only
  public shared ({ caller }) func createProduct(
    name : Text,
    categoryId : Nat,
    costPrice : Nat,
    sellingPrice : Nat,
    supplier : ?Text,
  ) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create products");
    };
    let id = nextProductId;
    let product = {
      id;
      name;
      categoryId;
      costPrice;
      sellingPrice;
      stockQuantity = 0;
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
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update products");
    };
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
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };
    products.remove(id);
  };

  // Add Stock - Admin only
  public shared ({ caller }) func addStock(productId : Nat, quantity : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add stock");
    };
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

  // Record Sale - Admin only (financial transaction)
  public shared ({ caller }) func recordSale(
    items : [(Nat, Nat)],
    paymentMode : PaymentMode,
    customerId : ?Nat,
  ) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can record sales");
    };
    let saleItems = List.empty<SaleItem>();
    var totalAmount = 0;

    // Process items and update stock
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

  // Record Partial Payment - Admin only (financial transaction)
  public shared ({ caller }) func recordPartialPayment(saleId : Nat, amount : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can record payments");
    };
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

  // Customer CRUD - Admin only
  public shared ({ caller }) func createCustomer(name : Text, phone : ?Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create customers");
    };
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
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update customers");
    };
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
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete customers");
    };
    customers.remove(id);
  };

  // Query functions - User level access (read-only)
  public query ({ caller }) func getCategories() : async [Category] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view categories");
    };
    categories.values().toArray();
  };

  public query ({ caller }) func getProductsByCategory(categoryId : Nat) : async [ProductView] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view products");
    };
    let filteredProducts = products.values().toArray().filter(
      func(product) { product.categoryId == categoryId }
    );
    filteredProducts.map(
      func(product) { Product.toView(product) }
    );
  };

  // Helper function (private)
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
};
