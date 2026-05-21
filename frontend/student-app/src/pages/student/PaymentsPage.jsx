import { motion, AnimatePresence } from "framer-motion";
import { 
  CreditCard, 
  DollarSign, 
  CheckCircle2, 
  Clock, 
  ArrowUpRight, 
  ShieldCheck,
  HelpCircle,
  X,
  QrCode,
  Loader2,
  Copy
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const transactions = [
  { id: "TX-9021", date: "Oct 12, 2026", amount: "$250.00", category: "Registration Fee", status: "Successful", method: "Visa •••• 4242" },
  { id: "TX-9105", date: "Oct 18, 2026", amount: "$150.00", category: "Document Processing", status: "Successful", method: "Mastercard •••• 8888" },
];

export default function PaymentsPage() {
  const [showQR, setShowQR] = useState(false);
  const [activeMethod, setActiveMethod] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const navigate = useNavigate();

  const handlePayNow = (method = "Binance") => {
    setActiveMethod(method);
    setShowQR(true);
  };

  const handleConfirmPayment = async () => {
    setConfirming(true);
    await new Promise(r => setTimeout(r, 1500));
    setConfirming(false);
    setShowQR(false);
    toast.success("Payment detected!", { description: "We are processing your transaction. You will receive a confirmation email." });
  };

  const handleCopyAddress = (addr) => {
    navigator.clipboard.writeText(addr).then(() => {
      toast.success("Address copied to clipboard!");
    });
  };

  return (
    <div className="space-y-8 pb-10">
      {/* QR Code Modal */}
      <AnimatePresence>
        {showQR && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl max-w-md w-full overflow-hidden relative border border-slate-100 dark:border-slate-800"
            >
              <button 
                onClick={() => setShowQR(false)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
              
              <div className="p-10 flex flex-col items-center text-center">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-lg ${
                  activeMethod === "Binance" ? "bg-yellow-400 text-black" : "bg-orange-500 text-white"
                }`}>
                  <span className="font-black text-xs tracking-tighter">{activeMethod?.toUpperCase()}</span>
                </div>
                
                <h3 className="text-2xl font-bold mb-2">Scan to Pay</h3>
                <p className="text-slate-500 text-sm mb-8">
                  Scan this QR code using your {activeMethod} app to complete the payment of <span className="font-bold text-slate-900 dark:text-white">$1,450.00</span>.
                </p>
                
                <div className="relative p-6 bg-white rounded-3xl border-4 border-slate-50 shadow-inner mb-8">
                  <div className="w-64 h-64 flex items-center justify-center overflow-hidden rounded-xl">
                    <img
                      src={activeMethod === "Binance" ? "/binance_qr.png" : "/bybit_qr.png"}
                      alt={`${activeMethod} QR Code`}
                      className="w-full h-full object-contain"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  </div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-white rounded-xl shadow-lg flex items-center justify-center">
                    <QrCode className={`w-6 h-6 ${activeMethod === "Binance" ? "text-yellow-500" : "text-orange-500"}`} />
                  </div>
                </div>

                <button
                  onClick={() => handleCopyAddress(activeMethod === "Binance" ? "bnb1...youraddress" : "0x...yourbybitaddress")}
                  className="flex items-center gap-2 text-xs text-slate-500 hover:text-blue-600 transition-colors mb-4 mx-auto"
                >
                  <Copy className="w-3 h-3" />
                  Copy wallet address
                </button>
                
                <div className="space-y-4 w-full">
                  <button
                    onClick={handleConfirmPayment}
                    disabled={confirming}
                    className="w-full py-4 bg-[#0f3b7f] text-white rounded-2xl font-bold shadow-lg hover:bg-blue-900 transition-all disabled:opacity-70 flex items-center justify-center gap-2"
                  >
                    {confirming ? <><Loader2 className="w-5 h-5 animate-spin" /> Confirming...</> : "I have paid"}
                  </button>
                  <p className="text-[10px] text-slate-400 font-medium">
                    Payments are usually verified within 5-10 minutes.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Payments & Billing</h1>
          <p className="text-muted-foreground mt-1">Manage your application fees and service payments securely.</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex -space-x-2">
            {[1,2,3,4].map(i => (
              <div key={i} className="w-8 h-8 rounded-full border-2 border-white dark:border-slate-900 bg-slate-100 dark:bg-slate-800 flex items-center justify-center overflow-hidden">
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i}`} alt="User" />
              </div>
            ))}
          </div>
          <span className="text-xs font-bold text-slate-500">Trusted by 10k+ students</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Payment Section */}
        <div className="lg:col-span-2 space-y-8">
          {/* Active Balance Card */}
          <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-slate-900 via-slate-800 to-blue-900 p-8 sm:p-10 text-white shadow-2xl">
            <div className="absolute top-0 right-0 p-10 opacity-10">
              <CreditCard className="w-48 h-48" />
            </div>
            <div className="relative z-10 flex flex-col md:flex-row justify-between gap-8">
              <div className="space-y-4">
                <p className="text-blue-200/80 font-bold uppercase tracking-widest text-xs">Total Outstanding</p>
                <div className="flex items-baseline space-x-2">
                  <span className="text-5xl font-black">$1,450.00</span>
                  <span className="text-blue-300/60 font-medium">USD</span>
                </div>
                <div className="flex items-center space-x-4 pt-4">
                  <div className="flex items-center space-x-1.5 text-xs text-emerald-400 font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Next due in 12 days</span>
                  </div>
                  <div className="w-px h-4 bg-white/10"></div>
                  <div className="flex items-center space-x-1.5 text-xs text-blue-200">
                    <Clock className="w-4 h-4" />
                    <span>Lomonosov Tuition</span>
                  </div>
                </div>
              </div>
              <div className="shrink-0 flex flex-col justify-end">
                <button 
                  onClick={() => handlePayNow("Binance")}
                  className="px-8 py-4 bg-white text-blue-900 rounded-2xl font-black shadow-lg hover:scale-105 active:scale-95 transition-all flex items-center space-x-2"
                >
                  <span>Pay Now</span>
                  <ArrowUpRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* History */}
          <div className="glass-card rounded-[2.5rem] overflow-hidden bg-white/50 dark:bg-slate-900/30 border border-slate-100 dark:border-slate-800 shadow-sm">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-xl font-bold">Payment History</h2>
              <button
                onClick={() => navigate("/receipts")}
                className="text-sm font-bold text-blue-600 hover:underline transition-colors"
              >View All</button>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {transactions.map((tx) => (
                <div key={tx.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center shadow-sm">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 dark:text-slate-200">{tx.category}</h4>
                      <div className="flex items-center space-x-3 text-xs text-slate-400 mt-0.5">
                        <span className="font-mono">{tx.id}</span>
                        <span>•</span>
                        <span>{tx.date}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end sm:space-x-8">
                    <div className="text-right">
                      <p className="font-black text-slate-900 dark:text-white">{tx.amount}</p>
                      <p className="text-[10px] text-slate-400 font-medium">{tx.method}</p>
                    </div>
                    <button
                      onClick={() => navigate("/receipts")}
                      title="View receipt"
                      className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                    >
                      <ArrowUpRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="glass-card rounded-[2rem] p-8 bg-[#0f3b7f] text-white border-none shadow-xl relative overflow-hidden">
            <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
            <h3 className="text-lg font-bold mb-4 flex items-center">
              <ShieldCheck className="w-5 h-5 mr-2 text-blue-400" />
              Secure Checkout
            </h3>
            <p className="text-xs text-blue-100/70 leading-relaxed mb-6">
              All transactions are encrypted using SSL. We do not store your full card details.
            </p>
            <div className="grid grid-cols-3 gap-2 grayscale opacity-70">
              <div className="h-8 bg-white/20 rounded-lg flex items-center justify-center text-[8px] font-black">BINANCE</div>
              <div className="h-8 bg-white/20 rounded-lg flex items-center justify-center text-[8px] font-black">BYBIT</div>
              <div className="h-8 bg-white/20 rounded-lg flex items-center justify-center text-[8px] font-black">CASH</div>
            </div>
          </div>

          <div className="glass-card rounded-[2rem] p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
            <h3 className="text-lg font-bold mb-4">Payment Methods</h3>
            <div className="space-y-3">
              <div 
                onClick={() => handlePayNow("Binance")}
                className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 cursor-pointer hover:border-blue-300 transition-all group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-yellow-400 text-black rounded-lg shadow-sm flex items-center justify-center text-[7px] font-black transition-transform group-hover:scale-110">BINANCE</div>
                  <span className="text-sm font-bold tracking-tighter">Verified Pay</span>
                </div>
                <span className="text-[10px] font-bold text-emerald-500 uppercase">Active</span>
              </div>
              <div 
                onClick={() => handlePayNow("Bybit")}
                className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 cursor-pointer hover:border-orange-300 transition-all group"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-orange-500 text-white rounded-lg shadow-sm flex items-center justify-center text-[7px] font-black transition-transform group-hover:scale-110">BYBIT</div>
                  <span className="text-sm font-bold tracking-tighter">Bybit Wallet</span>
                </div>
              </div>
              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 opacity-60">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-slate-900 text-white rounded-lg shadow-sm flex items-center justify-center text-[7px] font-black">CASH</div>
                  <span className="text-sm font-bold tracking-tighter">In-Person Pay</span>
                </div>
              </div>
              <button
                onClick={() => toast.info("New payment methods can be added by contacting support.")}
                className="w-full py-3 rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-slate-400 text-xs font-bold hover:border-blue-400 hover:text-blue-600 transition-all"
              >
                + Add New Method
              </button>
            </div>
          </div>

          <button
            onClick={() => navigate("/support")}
            className="w-full flex items-center justify-center space-x-2 text-sm font-bold text-slate-500 hover:text-slate-800 transition-colors"
          >
            <HelpCircle className="w-4 h-4" />
            <span>Need billing help?</span>
          </button>
        </div>
      </div>
    </div>
  );
}
