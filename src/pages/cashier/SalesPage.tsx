import {
useEffect,
useMemo,
useState
} from "react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import "./css/SalesPage.css";


type Product={
productId:number;
productName:string;
sku:string;
barcode?:string;
sellingPrice:number;
taxable:boolean;
category?:{
categoryName:string;
};
inventory?:{
quantityAvailable:number;
};
};

type Customer={
customerId:number;
firstName:string;
lastName:string;
};

type CartItem={
productId:number;
productName:string;
sku:string;
quantity:number;
unitPrice:number;
discount:number;
total:number;
};

export default function SalesPage(){
const { user } = useAuth();

const [products,setProducts]=useState<Product[]>([]);
const [customers,setCustomers]=useState<Customer[]>([]);
const [search,setSearch]=useState("");
const [customerId,setCustomerId]=useState("");
const [paymentMethod,setPaymentMethod]=useState("CASH");
const [amountPaid,setAmountPaid]=useState(0);
const [cart,setCart]=useState<CartItem[]>([]);
const [message,setMessage]=useState("");
const [error,setError]=useState("");

useEffect(()=>{
loadProducts();
loadCustomers();
},[]);

const loadProducts=async()=>{
try{
const response=await api.get("/admin/models/products");
setProducts(response.data.data);
}catch(err){
console.log(err);
}
};

const loadCustomers=async()=>{
try{
const response=await api.get("/admin/customers");
setCustomers(response.data.data);
}catch(err){
console.log(err);
}
};

const filteredProducts=products.filter(product=>{
const keyword=search.toLowerCase();
return(
product.productName.toLowerCase().includes(keyword) ||
product.sku.toLowerCase().includes(keyword) ||
product.barcode?.toLowerCase().includes(keyword)
);
});

// ADD PRODUCT TO CART
const selectProduct=(product:Product)=>{
// Check if product is in stock
if ((product.inventory?.quantityAvailable ?? 0) <= 0) {
setError("Product is out of stock.");
return;
}

setCart(prev=>{
const exists=prev.find(
item=>item.productId===product.productId
);

if(exists){
return prev.map(item=>{
if(item.productId!==product.productId)
return item;

const qty=item.quantity+1;
return{
...item,
quantity:qty,
total: (qty*item.unitPrice) - item.discount
};
});
}

return[
...prev,
{
productId:product.productId,
productName:product.productName,
sku:product.sku,
quantity:1,
unitPrice:Number(product.sellingPrice),
discount:0,
total:Number(product.sellingPrice)
}
];
});

setSearch("");
setError("");
};

const updateQuantity=(index:number,value:number)=>{
// Prevent negative or zero quantities
const newQuantity = Math.max(1, value);
const updated=[...cart];
updated[index].quantity=newQuantity;
updated[index].total=
(newQuantity * updated[index].unitPrice) - updated[index].discount;
setCart(updated);
};

const updateDiscount=(index:number,value:number)=>{
const updated=[...cart];
updated[index].discount=Math.max(0, value);
updated[index].total=
(updated[index].quantity * updated[index].unitPrice) - value;
setCart(updated);
};

const removeItem=(index:number)=>{
setCart(cart.filter((_,i)=>i!==index));
};

const subtotal=useMemo(()=>{
return cart.reduce((sum,item)=>sum+item.total,0);
},[cart]);

const change=amountPaid-subtotal;

// COMPLETE SALE
const completeSale=async()=>{
setMessage("");
setError("");

// Check if user is logged in
if (!user) {
setError("You are not logged in.");
return;
}

if(cart.length===0){
setError("Cart is empty.");
return;
}

if(amountPaid < subtotal){
setError("Insufficient payment.");
return;
}

try{
const saleData={
customerId: customerId === "" ? null : Number(customerId),
userId: user.userId, // Now sending the logged-in user's ID
paymentMethod,
amountPaid,
items: cart.map(item=>({
productId:item.productId,
quantity:item.quantity,
unitPrice:item.unitPrice,
discount:item.discount,
total:item.total
}))
};

console.log("Sending Sale:", saleData);

const response=await api.post("/admin/sales", saleData);

if(response.data.success){
setMessage("Sale completed successfully.");
setCart([]);
setAmountPaid(0);
setCustomerId("");
// Reload products to update inventory
loadProducts();
}
}catch(err:any){
console.error(err);
setError(
err.response?.data?.message ??
"Unable to complete sale."
);
}
};

return(
<div className="sales-page">
<div className="sales-card">
<h2>Sales Transaction</h2>

{/* Display logged-in cashier info */}
{user && (
<p className="cashier-info">
Cashier: <strong>{user.firstName} {user.lastName}</strong>
</p>
)}

{message && <p className="success-message">{message}</p>}
{error && <p className="error-message">{error}</p>}

<div className="search-section">
<input
placeholder="Search Product Name, SKU or Barcode"
value={search}
onChange={e=>setSearch(e.target.value)}
/>

{search && (
<div className="search-results">
{filteredProducts.map(product=>(
<div
key={product.productId}
className={`search-item ${(product.inventory?.quantityAvailable ?? 0) <= 0 ? 'out-of-stock' : ''}`}
onClick={()=>selectProduct(product)}
>
<strong>{product.productName}</strong>
<br/>
SKU: {product.sku}
<br/>
Stock: {product.inventory?.quantityAvailable ?? 0}
{(product.inventory?.quantityAvailable ?? 0) <= 0 && (
<span className="stock-warning"> - OUT OF STOCK</span>
)}
</div>
))}
{filteredProducts.length === 0 && (
<div className="no-results">No products found</div>
)}
</div>
)}
</div>

<h3>Shopping Cart</h3>

<table className="cart-table">
<thead>
<tr>
<th>Product</th>
<th>Quantity</th>
<th>Price</th>
<th>Discount</th>
<th>Total</th>
<th>Remove</th>
</tr>
</thead>
<tbody>
{cart.map((item,index)=>(
<tr key={index}>
<td>{item.productName}</td>
<td>
<input
type="number"
min="1"
value={item.quantity}
onChange={e=>
updateQuantity(index, Number(e.target.value))
}
/>
</td>
<td>M{item.unitPrice}</td>
<td>
<input
type="number"
min="0"
value={item.discount}
onChange={e=>
updateDiscount(index, Number(e.target.value))
}
/>
</td>
<td>M{item.total.toFixed(2)}</td>
<td>
<button
className="remove-btn"
onClick={()=>removeItem(index)}
>
X
</button>
</td>
</tr>
))}
{cart.length === 0 && (
<tr>
<td colSpan={6} className="empty-cart">
Cart is empty
</td>
</tr>
)}
</tbody>
</table>

<div className="payment-section">
<div>
<label>Customer</label>
<select
value={customerId}
onChange={e=>setCustomerId(e.target.value)}
>
<option value="">Walk In Customer</option>
{customers.map(customer=>(
<option
key={customer.customerId}
value={customer.customerId}
>
{customer.firstName} {customer.lastName}
</option>
))}
</select>
</div>

<div>
<label>Payment Method</label>
<select
value={paymentMethod}
onChange={e=>setPaymentMethod(e.target.value)}
>
<option value="CASH">Cash</option>
<option value="CARD">Card</option>
          <option value="MOBILE_MONEY">Mobile Money</option>
</select>
</div>

<div>
<label>Amount Paid</label>
<input
type="number"
min="0"
value={amountPaid}
onChange={e=>
setAmountPaid(Number(e.target.value))
}
/>
</div>
</div>

<div className="totals">
<h3>Subtotal: M{subtotal.toFixed(2)}</h3>
<h3>Change: M{change.toFixed(2)}</h3>

<button
className="primary-btn"
onClick={completeSale}
disabled={cart.length === 0 || amountPaid < subtotal || !user}
>
Complete Sale
</button>
</div>
</div>
</div>
);
}