import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";
import { User, Mail, Calendar, Shield } from "lucide-react";
import { format } from "date-fns";

export default function Profile() {
  const { user } = useAuth();

  return (
    <Layout>
      <h1 className="text-2xl font-bold text-slate-100 mb-6">Profile</h1>

      <div className="max-w-lg">
        <div className="card p-7">
          {/* Avatar */}
          <div className="flex items-center gap-5 mb-7 pb-7 border-b border-slate-700">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-sky-500/20">
              {user?.full_name?.[0]?.toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-100">{user?.full_name}</h2>
              <p className="text-sm text-slate-500">{user?.email}</p>
              {user?.is_admin && (
                <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[11px] font-medium">
                  <Shield size={10} /> Admin
                </span>
              )}
            </div>
          </div>

          {/* Info rows */}
          <div className="space-y-4">
            {[
              { icon: User,     label: "Full Name",   value: user?.full_name },
              { icon: Mail,     label: "Email",       value: user?.email },
              { icon: Calendar, label: "Member Since", value: user?.created_at ? format(new Date(user.created_at), "dd MMM yyyy") : "—" },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-4">
                <div className="w-9 h-9 rounded-lg bg-slate-900 flex items-center justify-center shrink-0">
                  <Icon size={15} className="text-slate-500" />
                </div>
                <div>
                  <p className="text-[11px] text-slate-500 uppercase tracking-wider">{label}</p>
                  <p className="text-sm text-slate-300 font-medium">{value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
