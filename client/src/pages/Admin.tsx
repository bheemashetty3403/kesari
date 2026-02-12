import { useUser, useLogin, useLogout } from "@/hooks/use-auth";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useOrders, useUpdateOrderStatus } from "@/hooks/use-orders";
import { useProducts, useCreateProduct, useDeleteProduct } from "@/hooks/use-products";
import { useFeedback } from "@/hooks/use-feedback";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Package, Users, MessageSquare, Plus, Trash2, LogOut, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

// Admin Dashboard Component
function Dashboard() {
  const { mutate: logout } = useLogout();
  const { data: orders, isLoading: ordersLoading } = useOrders();
  const { data: products, isLoading: productsLoading } = useProducts();
  const { data: feedback, isLoading: feedbackLoading } = useFeedback();
  const { mutate: updateStatus } = useUpdateOrderStatus();
  const { mutate: deleteProduct } = useDeleteProduct();

  // Create Product Form logic
  const { register, handleSubmit, reset } = useForm();
  const { mutate: createProduct } = useCreateProduct();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const onSubmitProduct = (data: any) => {
    // Transform string inputs to correct types
    const productData = {
      ...data,
      price: Number(data.price),
      stock: Number(data.stock),
      weightOptions: data.weightOptions.split(',').map((s: string) => s.trim()),
      benefits: data.benefits.split(',').map((s: string) => s.trim()),
    };
    createProduct(productData, {
      onSuccess: () => {
        setIsDialogOpen(false);
        reset();
      }
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-primary text-primary-foreground p-6 fixed h-full hidden md:block">
        <h2 className="text-2xl font-display font-bold mb-8">Admin Panel</h2>
        <nav className="space-y-2">
          <Button variant="ghost" className="w-full justify-start text-primary-foreground hover:bg-white/10 hover:text-white">
            <Package className="mr-2 h-4 w-4" /> Dashboard
          </Button>
        </nav>
        <div className="absolute bottom-6 left-6">
          <Button variant="ghost" className="text-primary-foreground hover:bg-white/10 hover:text-white" onClick={() => logout()}>
            <LogOut className="mr-2 h-4 w-4" /> Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-8">
        <div className="flex justify-between items-center mb-8">
           <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
           <div className="md:hidden">
             <Button variant="outline" onClick={() => logout()}><LogOut className="h-4 w-4" /></Button>
           </div>
        </div>

        <Tabs defaultValue="orders" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:w-[400px]">
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="products">Products</TabsTrigger>
            <TabsTrigger value="feedback">Feedback</TabsTrigger>
          </TabsList>

          {/* Orders Tab */}
          <TabsContent value="orders">
             <Card>
               <CardHeader>
                 <CardTitle>Recent Orders</CardTitle>
               </CardHeader>
               <CardContent>
                 {ordersLoading ? <Loader2 className="animate-spin" /> : (
                   <Table>
                     <TableHeader>
                       <TableRow>
                         <TableHead>Order ID</TableHead>
                         <TableHead>Customer</TableHead>
                         <TableHead>Amount</TableHead>
                         <TableHead>Status</TableHead>
                         <TableHead>Actions</TableHead>
                       </TableRow>
                     </TableHeader>
                     <TableBody>
                       {orders?.map((order) => (
                         <TableRow key={order.id}>
                           <TableCell className="font-mono">#{order.id}</TableCell>
                           <TableCell>{order.customerName}</TableCell>
                           <TableCell>₹{order.totalAmount}</TableCell>
                           <TableCell>
                             <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                               order.orderStatus === 'Delivered' ? 'bg-green-100 text-green-800' : 
                               order.orderStatus === 'Pending' ? 'bg-yellow-100 text-yellow-800' : 
                               'bg-blue-100 text-blue-800'
                             }`}>
                               {order.orderStatus}
                             </span>
                           </TableCell>
                           <TableCell>
                             <select 
                               className="border rounded px-2 py-1 text-sm bg-white"
                               value={order.orderStatus}
                               onChange={(e) => updateStatus({ id: order.id, status: e.target.value as any })}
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

          {/* Products Tab */}
          <TabsContent value="products">
            <div className="flex justify-between mb-4">
              <h2 className="text-xl font-bold">Product Catalog</h2>
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button><Plus className="mr-2 h-4 w-4" /> Add Product</Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg overflow-y-auto max-h-[90vh]">
                  <DialogHeader>
                    <DialogTitle>Add New Product</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit(onSubmitProduct)} className="space-y-4">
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
                        <Input type="number" {...register("price")} required />
                      </div>
                      <div className="space-y-2">
                        <Label>Stock</Label>
                        <Input type="number" {...register("stock")} required />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Category</Label>
                      <Input {...register("category")} required placeholder="Jaggery Powder" />
                    </div>
                    <div className="space-y-2">
                      <Label>Image URL</Label>
                      <Input {...register("imageUrl")} required placeholder="https://..." />
                    </div>
                    <div className="space-y-2">
                      <Label>Weight Options (comma separated)</Label>
                      <Input {...register("weightOptions")} required placeholder="500g, 1kg" />
                    </div>
                    <div className="space-y-2">
                      <Label>Benefits (comma separated)</Label>
                      <Input {...register("benefits")} required placeholder="Rich in iron, Immunity booster" />
                    </div>
                    <Button type="submit" className="w-full">Create Product</Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products?.map((product) => (
                <div key={product.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex gap-4">
                  <img src={product.imageUrl} alt={product.name} className="w-20 h-20 object-cover rounded-lg" />
                  <div className="flex-grow">
                    <h4 className="font-bold text-gray-800">{product.name}</h4>
                    <p className="text-sm text-gray-500 mb-2">Stock: {product.stock}</p>
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-primary">₹{product.price}</span>
                      <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => deleteProduct(product.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
          
          {/* Feedback Tab */}
          <TabsContent value="feedback">
            <Card>
              <CardHeader>
                <CardTitle>Customer Feedback</CardTitle>
              </CardHeader>
              <CardContent>
                {feedbackLoading ? <Loader2 className="animate-spin" /> : (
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
                      {feedback?.map((f) => (
                        <TableRow key={f.id}>
                          <TableCell className="font-medium">{f.name}</TableCell>
                          <TableCell>{f.email}</TableCell>
                          <TableCell className="max-w-md truncate" title={f.message}>{f.message}</TableCell>
                          <TableCell>{f.createdAt ? new Date(f.createdAt).toLocaleDateString() : '-'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

// Login Component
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
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <div className="w-12 h-12 bg-primary text-white rounded-full flex items-center justify-center mx-auto mb-2 text-xl font-bold font-serif">SK</div>
          <CardTitle className="text-2xl font-display">Admin Access</CardTitle>
          <p className="text-sm text-muted-foreground">Please sign in to continue</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label>User ID</Label>
              <Input value={username} onChange={(e) => setUsername(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <Button className="w-full bg-primary hover:bg-primary/90" type="submit" disabled={isPending}>
              {isPending ? <Loader2 className="animate-spin mr-2" /> : null}
              Sign In
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

// Main Admin Page Wrapper
export default function Admin() {
  const { data: user, isLoading } = useUser();

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><div className="loader"></div></div>;

  if (!user) {
    return <Login />;
  }

  return <Dashboard />;
}
