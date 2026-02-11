import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { useCart } from "@/context/CartContext";
import { useCreateOrder } from "@/hooks/use-orders";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { api } from "@shared/routes";

// Define schema for form validation
const checkoutSchema = z.object({
  customerName: z.string().min(2, "Name is required"),
  phone: z.string().min(10, "Valid phone number is required"),
  email: z.string().email("Valid email is required"),
  address: z.string().min(10, "Full address is required"),
  pincode: z.string().min(6, "Valid pincode is required"),
  deliveryNotes: z.string().optional(),
  paymentMethod: z.enum(["COD", "Online"]),
});

type CheckoutForm = z.infer<typeof checkoutSchema>;

export default function Checkout() {
  const { items, totalAmount, clearCart } = useCart();
  const { mutate: createOrder, isPending } = useCreateOrder();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { register, handleSubmit, watch, formState: { errors } } = useForm<CheckoutForm>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      paymentMethod: "Online"
    }
  });

  const paymentMethod = watch("paymentMethod");

  // Load Razorpay script
  const loadRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const onSubmit = async (data: CheckoutForm) => {
    if (items.length === 0) {
      toast({ title: "Cart Empty", description: "Add items to cart first", variant: "destructive" });
      return;
    }

    if (data.paymentMethod === "COD") {
      createOrder({
        ...data,
        items,
        totalAmount,
        paymentStatus: "Unpaid",
      }, {
        onSuccess: (order) => {
          clearCart();
          setLocation(`/success/${order.id}`);
        }
      });
    } else {
      // Online Payment Flow
      const res = await loadRazorpay();
      if (!res) {
        toast({ title: "Error", description: "Razorpay SDK failed to load", variant: "destructive" });
        return;
      }

      try {
        // 1. Create Order on Server
        const orderRes = await fetch(api.payment.createOrder.path, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: totalAmount }),
        });
        const orderData = await orderRes.json();

        // 2. Open Razorpay
        const options = {
          key: "rzp_test_YOUR_KEY_HERE", // Ideally from env, but for demo hardcode or leave blank
          amount: orderData.amount,
          currency: orderData.currency,
          name: "Sri Yuva Kesari",
          description: "Order Payment",
          order_id: orderData.id,
          handler: async function (response: any) {
             // 3. Verify Payment
             const verifyRes = await fetch(api.payment.verifyPayment.path, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(response),
             });
             const verifyData = await verifyRes.json();

             if (verifyData.success) {
               // 4. Create Order in DB
               createOrder({
                  ...data,
                  items,
                  totalAmount,
                  paymentStatus: "Paid",
                  razorpayPaymentId: response.razorpay_payment_id,
                  razorpayOrderId: response.razorpay_order_id,
                }, {
                  onSuccess: (order) => {
                    clearCart();
                    setLocation(`/success/${order.id}`);
                  }
                });
             } else {
               toast({ title: "Payment Failed", description: "Verification failed", variant: "destructive" });
             }
          },
          prefill: {
            name: data.customerName,
            email: data.email,
            contact: data.phone,
          },
          theme: {
            color: "#15803d", // Primary green
          },
        };

        const paymentObject = new (window as any).Razorpay(options);
        paymentObject.open();

      } catch (error) {
        console.error(error);
        toast({ title: "Error", description: "Something went wrong initiating payment", variant: "destructive" });
      }
    }
  };

  if (items.length === 0) {
    setLocation("/cart");
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-32">
        <h1 className="text-3xl font-display font-bold mb-8">Checkout</h1>
        
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 bg-card p-8 rounded-2xl border border-border shadow-sm">
              <div className="space-y-4">
                <h3 className="text-xl font-bold border-b pb-2">Contact Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="customerName">Full Name</Label>
                    <Input id="customerName" {...register("customerName")} placeholder="John Doe" />
                    {errors.customerName && <span className="text-red-500 text-sm">{errors.customerName.message}</span>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input id="phone" {...register("phone")} placeholder="+91 98765 43210" />
                    {errors.phone && <span className="text-red-500 text-sm">{errors.phone.message}</span>}
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input id="email" type="email" {...register("email")} placeholder="john@example.com" />
                    {errors.email && <span className="text-red-500 text-sm">{errors.email.message}</span>}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-bold border-b pb-2">Shipping Address</h3>
                <div className="space-y-2">
                  <Label htmlFor="address">Full Address</Label>
                  <Textarea id="address" {...register("address")} placeholder="House No, Street, Landmark..." />
                  {errors.address && <span className="text-red-500 text-sm">{errors.address.message}</span>}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div className="space-y-2">
                    <Label htmlFor="pincode">Pincode</Label>
                    <Input id="pincode" {...register("pincode")} placeholder="530001" />
                    {errors.pincode && <span className="text-red-500 text-sm">{errors.pincode.message}</span>}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="deliveryNotes">Delivery Notes (Optional)</Label>
                  <Textarea id="deliveryNotes" {...register("deliveryNotes")} placeholder="Any specific instructions..." />
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xl font-bold border-b pb-2">Payment Method</h3>
                <RadioGroup defaultValue="Online" className="grid grid-cols-2 gap-4" onValueChange={(val) => {
                   // Manual handling if needed, or rely on form
                }}>
                  <div className={`flex items-center space-x-2 border rounded-xl p-4 cursor-pointer transition-colors ${paymentMethod === 'Online' ? 'border-primary bg-primary/5' : ''}`}>
                    <RadioGroupItem value="Online" id="online" {...register("paymentMethod")} />
                    <Label htmlFor="online" className="cursor-pointer font-medium">Online Payment (UPI/Card)</Label>
                  </div>
                  <div className={`flex items-center space-x-2 border rounded-xl p-4 cursor-pointer transition-colors ${paymentMethod === 'COD' ? 'border-primary bg-primary/5' : ''}`}>
                    <RadioGroupItem value="COD" id="cod" {...register("paymentMethod")} />
                    <Label htmlFor="cod" className="cursor-pointer font-medium">Cash on Delivery</Label>
                  </div>
                </RadioGroup>
              </div>

              <Button type="submit" size="lg" className="w-full h-14 text-lg rounded-xl" disabled={isPending}>
                {isPending ? <Loader2 className="animate-spin mr-2" /> : null}
                {isPending ? "Processing..." : `Pay ₹${totalAmount}`}
              </Button>
            </form>
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
             <div className="bg-secondary/20 p-6 rounded-2xl border border-secondary sticky top-32">
               <h3 className="font-bold text-lg mb-4">In Your Bag</h3>
               <div className="space-y-4 mb-6">
                 {items.map(item => (
                   <div key={`${item.productId}-${item.weight}`} className="flex justify-between text-sm">
                     <span>{item.name} x {item.quantity}</span>
                     <span className="font-medium">₹{item.price * item.quantity}</span>
                   </div>
                 ))}
               </div>
               <div className="border-t border-secondary pt-4 flex justify-between font-bold text-lg">
                 <span>Total Payble</span>
                 <span>₹{totalAmount}</span>
               </div>
             </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
