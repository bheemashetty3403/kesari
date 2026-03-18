import { useUser, useLogin, useLogout } from "@/hooks/use-auth";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useOrders, useUpdateOrderStatus } from "@/hooks/use-orders";
import {
  useProducts,
  useCreateProduct,
  useDeleteProduct,
} from "@/hooks/use-products";
import { useFeedback } from "@/hooks/use-feedback";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  MessageSquare,
  Plus,
  Trash2,
  LogOut,
  Loader2,
  Search,
  AlertTriangle,
} from "lucide-react";
import { useForm } from "react-hook-form";

/* -----------------------------------------
   Role Based Access (RBAC)
------------------------------------------ */

type Role = "ADMIN" | "MANAGER" | "STOCK" | "SUPPORT" | "DELIVERY";

const rolePermissions: Record<Role, string[]> = {
  ADMIN: ["dashboard", "orders", "products", "feedback", "operators"],
  MANAGER: ["dashboard", "orders", "products", "feedback"],
  STOCK: ["dashboard", "products"],
  SUPPORT: ["dashboard", "orders", "feedback"],
  DELIVERY: ["dashboard", "orders"],
};

const canAccess = (role: Role, module: string) => {
  return rolePermissions[role]?.includes(module);
};

/* -----------------------------------------
   Fake Operators List (UI Only)
   Replace with backend later
------------------------------------------ */

const defaultOperators = [
  { id: 1, name: "Santosh", role: "DELIVERY" },
  { id: 2, name: "Rakesh", role: "MANAGER" },
  { id: 3, name: "Sagar", role: "STOCK" },
];

/* -----------------------------------------
   Admin Dashboard Component
------------------------------------------ */

function Dashboard() {
  const { mutate: logout } = useLogout();
  const { data: orders, isLoading: ordersLoading } = useOrders();
  const { data: products, isLoading: productsLoading } = useProducts();
  const { data: feedback, isLoading: feedbackLoading } = useFeedback();
  const { mutate: updateStatus } = useUpdateOrderStatus();
  const { mutate: deleteProduct } = useDeleteProduct();

  const { register, handleSubmit, reset } = useForm();
  const { mutate: createProduct, isPending: createLoading } =
    useCreateProduct();

  const [activeTab, setActiveTab] = useState("dashboard");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  // Search
  const [productSearch, setProductSearch] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [feedbackSearch, setFeedbackSearch] = useState("");

  // Operators UI
  const [operators, setOperators] = useState(defaultOperators);
  const [newOperatorName, setNewOperatorName] = useState("");
  const [newOperatorRole, setNewOperatorRole] = useState<Role>("SUPPORT");

  // Assign orders UI
  const [assignedOrders, setAssignedOrders] = useState<Record<number, string>>(
    {},
  );

  // Current user role (from backend if available)
  // If your backend sends role, use user.role
  // for now it is ADMIN by default
  const userRole: Role = "ADMIN";

  /* -----------------------------------------
     Stats
  ------------------------------------------ */

  const totalOrders = orders?.length || 0;
  const pendingOrders =
    orders?.filter((o) => o.orderStatus === "Pending").length || 0;

  const totalProducts = products?.length || 0;
  const lowStockProducts =
    products?.filter((p) => Number(p.stock) <= 5).length || 0;

  const totalFeedback = feedback?.length || 0;

  /* -----------------------------------------
     Filters
  ------------------------------------------ */

  const filteredProducts = useMemo(() => {
    if (!products) return [];
    return products.filter((p) =>
      p.name.toLowerCase().includes(productSearch.toLowerCase()),
    );
  }, [products, productSearch]);

  const filteredOrders = useMemo(() => {
    if (!orders) return [];
    return orders.filter(
      (o) =>
        o.customerName.toLowerCase().includes(orderSearch.toLowerCase()) ||
        String(o.id).includes(orderSearch),
    );
  }, [orders, orderSearch]);

  const filteredFeedback = useMemo(() => {
    if (!feedback) return [];
    return feedback.filter(
      (f) =>
        f.name.toLowerCase().includes(feedbackSearch.toLowerCase()) ||
        f.email.toLowerCase().includes(feedbackSearch.toLowerCase()),
    );
  }, [feedback, feedbackSearch]);

  /* -----------------------------------------
     Create Product (Upload Image)
  ------------------------------------------ */

  const onSubmitProduct = (data: any) => {
    if (!imageFile) {
      alert("Please upload product image");
      return;
    }

    const formData = new FormData();

    formData.append("name", data.name);
    formData.append("description", data.description);
    formData.append("price", String(Number(data.price)));
    formData.append("stock", String(Number(data.stock)));
    formData.append("category", data.category);

    formData.append(
      "weightOptions",
      JSON.stringify(
        data.weightOptions.split(",").map((s: string) => s.trim()),
      ),
    );

    formData.append(
      "benefits",
      JSON.stringify(data.benefits.split(",").map((s: string) => s.trim())),
    );

    formData.append("image", imageFile);

    createProduct(formData, {
      onSuccess: () => {
        setIsDialogOpen(false);
        reset();
        setImageFile(null);
      },
    });
  };

  /* -----------------------------------------
     Operator Create (UI only)
  ------------------------------------------ */

  const addOperator = () => {
    if (!newOperatorName.trim()) return alert("Enter operator name");

    const newOperator = {
      id: Date.now(),
      name: newOperatorName,
      role: newOperatorRole,
    };

    setOperators([...operators, newOperator]);
    setNewOperatorName("");
    setNewOperatorRole("SUPPORT");
  };

  /* -----------------------------------------
     Sidebar Menu Items
  ------------------------------------------ */

  const menuItems = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "orders", label: "Orders", icon: ShoppingCart },
    { key: "products", label: "Products", icon: Package },
    { key: "feedback", label: "Feedback", icon: MessageSquare },
    { key: "operators", label: "Operators", icon: Users },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-72 bg-primary text-primary-foreground p-6 fixed h-full hidden md:flex flex-col">
        <h2 className="text-2xl font-bold mb-8">Admin Panel</h2>

        <nav className="space-y-2 flex-1">
          {menuItems.map((item) => {
            if (!canAccess(userRole, item.key)) return null;
            const Icon = item.icon;

            return (
              <Button
                key={item.key}
                variant={activeTab === item.key ? "secondary" : "ghost"}
                className={`w-full justify-start ${activeTab === item.key}`}
                onClick={() => setActiveTab(item.key)}
              >
                <Icon className="mr-2 h-4 w-4" />
                {item.label}
              </Button>
            );
          })}
        </nav>

        <div className="border-t border-white/20 pt-4">
          <Button
            variant="ghost"
            className="w-full justify-start text-primary-foreground hover:bg-white/10"
            onClick={() => logout()}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-72 p-6 md:p-10">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Admin Dashboard
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Manage products, stock, orders, feedback & operators
            </p>
          </div>

          <div className="md:hidden">
            <Button variant="outline" onClick={() => logout()}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Top Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
          <Card className="rounded-2xl shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm text-gray-500">
                Total Orders
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{totalOrders}</p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm text-gray-500">
                Pending Orders
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-orange-600">
                {pendingOrders}
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm text-gray-500">
                Total Products
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{totalProducts}</p>
            </CardContent>
          </Card>

          <Card className="rounded-2xl shadow-sm">
            <CardHeader>
              <CardTitle className="text-sm text-gray-500">Low Stock</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-red-600">
                {lowStockProducts}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="hidden"></TabsList>

          {/* DASHBOARD */}
          <TabsContent value="dashboard">
            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Welcome</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 leading-relaxed">
                  This admin panel gives full control over your website
                  operations. You can manage stock, orders, feedback and staff
                  workload. Use sidebar menu to access modules.
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ORDERS */}
          {canAccess(userRole, "orders") && (
            <TabsContent value="orders">
              <Card className="rounded-2xl shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Orders Management</CardTitle>

                  <div className="relative w-72">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    <Input
                      className="pl-9"
                      placeholder="Search Order / Customer..."
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                    />
                  </div>
                </CardHeader>

                <CardContent>
                  {ordersLoading ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Order ID</TableHead>
                          <TableHead>Customer</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Assign To</TableHead>
                          <TableHead>Update</TableHead>
                        </TableRow>
                      </TableHeader>

                      <TableBody>
                        {filteredOrders?.map((order) => (
                          <TableRow key={order.id}>
                            <TableCell className="font-mono">
                              #{order.id}
                            </TableCell>
                            <TableCell>{order.customerName}</TableCell>
                            <TableCell>₹{order.totalAmount}</TableCell>
                            <TableCell>
                              <span
                                className={`px-2 py-1 rounded-full text-xs font-bold ${
                                  order.orderStatus === "Delivered"
                                    ? "bg-green-100 text-green-800"
                                    : order.orderStatus === "Pending"
                                      ? "bg-yellow-100 text-yellow-800"
                                      : "bg-blue-100 text-blue-800"
                                }`}
                              >
                                {order.orderStatus}
                              </span>
                            </TableCell>

                            <TableCell>
                              <select
                                className="border rounded px-2 py-1 text-sm bg-white"
                                value={assignedOrders[order.id] || ""}
                                onChange={(e) =>
                                  setAssignedOrders({
                                    ...assignedOrders,
                                    [order.id]: e.target.value,
                                  })
                                }
                              >
                                <option value="">Not Assigned</option>
                                {operators.map((op) => (
                                  <option key={op.id} value={op.name}>
                                    {op.name} ({op.role})
                                  </option>
                                ))}
                              </select>
                            </TableCell>

                            <TableCell>
                              <select
                                className="border rounded px-2 py-1 text-sm bg-white"
                                value={order.orderStatus}
                                onChange={(e) =>
                                  updateStatus({
                                    id: order.id,
                                    status: e.target.value as any,
                                  })
                                }
                              >
                                <option value="Pending">Pending</option>
                                <option value="Packed">Packed</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Delivered">Delivered</option>
                              </select>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* PRODUCTS */}
          {canAccess(userRole, "products") && (
            <TabsContent value="products">
              <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    Product & Stock Management
                  </h2>
                  <p className="text-sm text-gray-500">
                    Add products, upload images, manage inventory stock.
                  </p>
                </div>

                <div className="flex gap-3 items-center">
                  <div className="relative w-64">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    <Input
                      className="pl-9"
                      placeholder="Search products..."
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                    />
                  </div>

                  <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                      <Button>
                        <Plus className="mr-2 h-4 w-4" /> Add Product
                      </Button>
                    </DialogTrigger>

                    <DialogContent className="max-w-lg overflow-y-auto max-h-[90vh]">
                      <DialogHeader>
                        <DialogTitle>Add New Product</DialogTitle>
                      </DialogHeader>

                      <form
                        onSubmit={handleSubmit(onSubmitProduct)}
                        className="space-y-4"
                      >
                        <div className="space-y-2">
                          <Label>Name</Label>
                          <Input {...register("name")} required />
                        </div>

                        <div className="space-y-2">
                          <Label>Description</Label>
                          <Input {...register("description")} required />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label>Price (₹)</Label>
                            <Input
                              type="number"
                              {...register("price")}
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label>Stock</Label>
                            <Input
                              type="number"
                              {...register("stock")}
                              required
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label>Category</Label>
                          <Input
                            {...register("category")}
                            required
                            placeholder="Jaggery Powder"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>Product Image (Upload)</Label>
                          <Input
                            type="file"
                            accept="image/*"
                            required
                            onChange={(e) => {
                              if (e.target.files && e.target.files.length > 0) {
                                setImageFile(e.target.files[0]);
                              }
                            }}
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>Weight Options (comma separated)</Label>
                          <Input
                            {...register("weightOptions")}
                            required
                            placeholder="500g, 1kg"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label>Benefits (comma separated)</Label>
                          <Input
                            {...register("benefits")}
                            required
                            placeholder="Rich in iron, Immunity booster"
                          />
                        </div>

                        <Button
                          type="submit"
                          className="w-full"
                          disabled={createLoading}
                        >
                          {createLoading ? (
                            <>
                              <Loader2 className="animate-spin mr-2" />{" "}
                              Uploading...
                            </>
                          ) : (
                            "Create Product"
                          )}
                        </Button>
                      </form>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>

              {productsLoading ? (
                <Loader2 className="animate-spin" />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredProducts?.map((product) => (
                    <div
                      key={product.id}
                      className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex gap-4"
                    >
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-20 h-20 object-cover rounded-xl"
                      />

                      <div className="flex-grow">
                        <h4 className="font-bold text-gray-900">
                          {product.name}
                        </h4>

                        <p className="text-sm text-gray-500">
                          Stock:{" "}
                          <span
                            className={`font-bold ${
                              Number(product.stock) <= 5
                                ? "text-red-600"
                                : "text-green-600"
                            }`}
                          >
                            {product.stock}
                          </span>
                        </p>

                        {Number(product.stock) <= 5 && (
                          <p className="text-xs flex items-center gap-1 text-red-600 mt-1">
                            <AlertTriangle className="w-3 h-3" /> Low stock
                          </p>
                        )}

                        <div className="flex justify-between items-center mt-3">
                          <span className="font-bold text-primary text-lg">
                            ₹{product.price}
                          </span>

                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-red-500 hover:text-red-600 hover:bg-red-50"
                            onClick={() => deleteProduct(product.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          )}

          {/* FEEDBACK */}
          {canAccess(userRole, "feedback") && (
            <TabsContent value="feedback">
              <Card className="rounded-2xl shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Feedback Management</CardTitle>

                  <div className="relative w-72">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                    <Input
                      className="pl-9"
                      placeholder="Search feedback..."
                      value={feedbackSearch}
                      onChange={(e) => setFeedbackSearch(e.target.value)}
                    />
                  </div>
                </CardHeader>

                <CardContent>
                  {feedbackLoading ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Message</TableHead>
                          <TableHead>Date</TableHead>
                        </TableRow>
                      </TableHeader>

                      <TableBody>
                        {filteredFeedback?.map((f) => (
                          <TableRow key={f.id}>
                            <TableCell className="font-medium">
                              {f.name}
                            </TableCell>
                            <TableCell>{f.email}</TableCell>
                            <TableCell
                              className="max-w-md truncate"
                              title={f.message}
                            >
                              {f.message}
                            </TableCell>
                            <TableCell>
                              {f.createdAt
                                ? new Date(f.createdAt).toLocaleDateString()
                                : "-"}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          )}

          {/* OPERATORS */}
          {canAccess(userRole, "operators") && (
            <TabsContent value="operators">
              <Card className="rounded-2xl shadow-sm">
                <CardHeader>
                  <CardTitle>Operators / Staff Management</CardTitle>
                </CardHeader>

                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Operator Name</Label>
                      <Input
                        value={newOperatorName}
                        onChange={(e) => setNewOperatorName(e.target.value)}
                        placeholder="Enter staff name"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Role</Label>
                      <select
                        className="w-full border rounded-md px-3 py-2 bg-white"
                        value={newOperatorRole}
                        onChange={(e) =>
                          setNewOperatorRole(e.target.value as Role)
                        }
                      >
                        <option value="ADMIN">ADMIN</option>
                        <option value="MANAGER">MANAGER</option>
                        <option value="STOCK">STOCK</option>
                        <option value="SUPPORT">SUPPORT</option>
                        <option value="DELIVERY">DELIVERY</option>
                      </select>
                    </div>

                    <div className="flex items-end">
                      <Button className="w-full" onClick={addOperator}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Operator
                      </Button>
                    </div>
                  </div>

                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Action</TableHead>
                      </TableRow>
                    </TableHeader>

                    <TableBody>
                      {operators.map((op) => (
                        <TableRow key={op.id}>
                          <TableCell className="font-medium">
                            {op.name}
                          </TableCell>
                          <TableCell>{op.role}</TableCell>
                          <TableCell>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() =>
                                setOperators(
                                  operators.filter((x) => x.id !== op.id),
                                )
                              }
                            >
                              Remove
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>

                  <p className="text-xs text-gray-500">
                    Note: Operator module is UI only. To make it permanent, you
                    must save operators in database.
                  </p>
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </main>
    </div>
  );
}

/* -----------------------------------------
   Login Component
------------------------------------------ */

function Login() {
  const { mutate: login, isPending } = useLogin();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    login({ username, password });
  };

  return (
    <div className="min-h-screen bg-primary/5 flex items-center justify-center p-4">
      <Card className="w-full max-w-md rounded-2xl shadow-sm">
        <CardHeader className="text-center space-y-2">
          <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center mx-auto mb-2 text-xl font-bold">
            SK
          </div>
          <CardTitle className="text-2xl font-bold">Admin Login</CardTitle>
          <p className="text-sm text-muted-foreground">
            Sign in to manage your website
          </p>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label>User ID</Label>
              <Input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Password</Label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <Button
              className="w-full bg-primary hover:bg-primary/90"
              type="submit"
              disabled={isPending}
            >
              {isPending ? <Loader2 className="animate-spin mr-2" /> : null}
              Sign In
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

/* -----------------------------------------
   Main Admin Wrapper
------------------------------------------ */

export default function Admin() {
  const { data: user, isLoading } = useUser();

  if (isLoading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin" />
      </div>
    );

  if (!user) {
    return <Login />;
  }

  return <Dashboard />;
}
