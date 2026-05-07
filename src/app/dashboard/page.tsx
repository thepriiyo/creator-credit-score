import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { ScoreArc } from "@/components/ScoreArc";
import { Search, History, BarChart3, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/Logo";


export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Fetch search history with scores
  const { data: history } = await supabase
    .from("scores")
    .select(`
      *,
      profile:profiles(*)
    `)
    .order("created_at", { ascending: false })
    .limit(10);

  return (
    <div className="min-h-screen bg-background">
      {/* Dashboard Nav */}
      <nav className="border-b border-light-gray bg-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <Logo size={28} />
          <div className="flex items-center space-x-4">

            <span className="text-sm text-muted-gray">{user.email}</span>
            <div className="w-8 h-8 bg-bone rounded-full border border-light-gray flex items-center justify-center">
              <span className="text-xs font-bold text-charcoal">
                {user.email?.[0].toUpperCase()}
              </span>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <header className="mb-12">
          <h1 className="text-4xl font-bold text-charcoal tracking-tight">Intelligence Dashboard</h1>
          <p className="text-muted-gray mt-2">Manage your historical audits and real-time intelligence feeds.</p>
        </header>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* History Sidebar */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white border border-light-gray rounded-3xl p-8">
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center space-x-3">
                  <History className="w-5 h-5 text-brand-gold" />
                  <h2 className="text-xl font-bold text-charcoal">Audit History</h2>
                </div>
                <Link href="/" className="text-sm font-bold text-brand-gold hover:underline">New Analysis</Link>
              </div>

              <div className="space-y-4">
                {history?.map((item) => (
                  <div key={item.id} className="group flex items-center justify-between p-4 bg-bone rounded-2xl hover:bg-white border border-transparent hover:border-light-gray transition-all">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-white rounded-xl border border-light-gray overflow-hidden">
                        {item.profile.avatar_url ? (
                          <img src={item.profile.avatar_url} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-brand-gold/10 text-brand-gold font-bold">
                            {item.profile.handle[0].toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="font-bold text-charcoal flex items-center">
                          {item.profile.display_name}
                          <span className="ml-2 text-[10px] bg-charcoal/5 px-2 py-0.5 rounded text-muted-gray uppercase tracking-widest">{item.profile.platform}</span>
                        </div>
                        <div className="text-sm text-muted-gray">{item.profile.handle}</div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-8">
                      <div className="text-right">
                        <div className="text-xs font-bold text-muted-gray uppercase tracking-widest">Score</div>
                        <div className="text-lg font-bold text-charcoal">{item.total_score}</div>
                      </div>
                      <Link href={`/score/${item.id}`} className="p-2 bg-white rounded-lg border border-light-gray group-hover:bg-brand-navy group-hover:text-white transition-all">
                        <ArrowUpRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                ))}
                
                {(!history || history.length === 0) && (
                  <div className="py-12 text-center">
                    <p className="text-muted-gray">No audits performed yet.</p>
                    <Link href="/" className="text-brand-gold font-bold mt-4 inline-block">Start your first audit</Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Stats Sidebar */}
          <div className="space-y-8">
            <div className="bg-brand-navy text-white rounded-3xl p-8">
              <BarChart3 className="w-8 h-8 text-brand-gold mb-4" />
              <h3 className="text-xl font-bold">Usage Metrics</h3>
              <div className="mt-6 space-y-4">
                <div className="flex justify-between items-center pb-4 border-b border-white/10">
                  <span className="text-white/60 text-sm">Monthly Audits</span>
                  <span className="font-bold">{history?.length || 0} / 50</span>
                </div>
                <div className="flex justify-between items-center pb-4 border-b border-white/10">
                  <span className="text-white/60 text-sm">API Tokens</span>
                  <span className="font-bold">Active</span>
                </div>
              </div>
              <button className="w-full mt-8 py-4 bg-brand-gold text-white rounded-xl font-bold hover:bg-brand-gold/90 transition-all">
                Upgrade Plan
              </button>
            </div>

            <div className="bg-white border border-light-gray rounded-3xl p-8">
              <h3 className="font-bold text-charcoal mb-4">Quick Start</h3>
              <p className="text-sm text-muted-gray leading-relaxed">
                Analyze any public YouTube or Instagram handle to generate a Creator Credit Score. Each audit includes engagement, audience, growth, and consistency analysis.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
