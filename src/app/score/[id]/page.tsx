import { createClient } from "@/utils/supabase/server";
import { notFound, redirect } from "next/navigation";
import { ScoreArc } from "@/components/ScoreArc";
import { ShieldCheck, Info, ArrowLeft, BarChart3, TrendingUp } from "lucide-react";
import Link from "next/link";
import { ScoreChart } from "@/components/ScoreChart";
import { ReportActions } from "@/components/ReportActions";

export default async function ScoreDetailPage({ params }: { params: { id: string } }) {
  const supabase = await createClient();
  const { id } = await params;

  const { data: report } = await supabase
    .from("scores")
    .select(`
      *,
      profile:profiles(*)
    `)
    .eq("id", id)
    .single();

  if (!report) {
    notFound();
  }

  // Fetch historical scores for the same profile
  const { data: history } = await supabase
    .from('scores')
    .select('created_at, total_score')
    .eq('profile_id', report.profile_id)
    .order('created_at', { ascending: true });

  const chartHistory = history?.map(h => ({
    date: h.created_at,
    score: h.total_score
  })) || [];

  const dimensions = [
    { label: "Engagement Authenticity", value: report.engagement_authenticity, max: 250, desc: "Measures the likelihood of real human interaction vs. automated bot traffic." },
    { label: "Audience Quality", value: report.audience_quality, max: 250, desc: "Evaluates follower demographics, verification status, and interest alignment." },
    { label: "Growth Health", value: report.growth_health, max: 250, desc: "Analyses the velocity and sustainability of follower acquisition over time." },
    { label: "Content Consistency", value: report.content_consistency, max: 250, desc: "Tracks posting frequency variance and platform-specific format compliance." },
  ];

  return (
    <div className="min-h-screen bg-bone">
      {/* Detail Nav */}
      <nav className="bg-white border-b border-light-gray sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link href="/dashboard" className="flex items-center text-sm font-bold text-muted-gray hover:text-charcoal transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
          </Link>
          <ReportActions />
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-12">
        {/* Profile Header */}
        <div className="bg-white border border-light-gray rounded-[2.5rem] p-10 mb-8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="flex items-center space-x-6">
              <div className="w-24 h-24 bg-bone rounded-[2rem] border-2 border-light-gray overflow-hidden">
                {report.profile.avatar_url ? (
                  <img src={report.profile.avatar_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-brand-gold/10 text-brand-gold text-3xl font-bold">
                    {report.profile.handle[0].toUpperCase()}
                  </div>
                )}
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h1 className="text-3xl font-bold text-charcoal">{report.profile.display_name}</h1>
                  {report.profile.is_verified && <ShieldCheck className="w-6 h-6 text-brand-gold fill-brand-gold/10" />}
                </div>
                <p className="text-lg text-muted-gray">{report.profile.handle}</p>
                <div className="flex items-center space-x-4 mt-3">
                  <span className="px-3 py-1 bg-bone border border-light-gray rounded-full text-xs font-bold uppercase tracking-widest text-muted-gray">
                    {report.profile.platform}
                  </span>
                  <span className="text-sm text-muted-gray">
                    Scraped {new Date(report.profile.scraped_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center bg-bone rounded-[2rem] p-6 border border-light-gray">
               <ScoreArc score={report.total_score} size={200} strokeWidth={12} />
            </div>
          </div>
        </div>

        {/* Detailed Breakdown */}
        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-charcoal flex items-center">
              <BarChart3 className="w-6 h-6 mr-3 text-brand-gold" />
              Dimension Breakdown
            </h2>
            {dimensions.map((dim, i) => (
              <div key={i} className="bg-white border border-light-gray rounded-3xl p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-charcoal">{dim.label}</h3>
                    <p className="text-xs text-muted-gray mt-1 leading-relaxed">{dim.desc}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-xl font-black text-charcoal">{dim.value}</div>
                    <div className="text-[10px] font-bold text-muted-gray uppercase">Max 250</div>
                  </div>
                </div>
                <div className="w-full bg-bone h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-brand-gold h-full"
                    style={{ width: `${(dim.value / dim.max) * 100}%` }}
                  />
                </div>
              </div>
            ))}
            
            <div className="bg-white border border-light-gray rounded-[2.5rem] p-10 mt-8 shadow-sm">
              <h2 className="text-2xl font-bold text-charcoal flex items-center mb-8">
                <TrendingUp className="w-6 h-6 mr-3 text-brand-gold" />
                Historical Trajectory
              </h2>
              <ScoreChart data={chartHistory} />
              <p className="text-xs text-muted-gray mt-6 italic text-center">
                Score variance tracked across multiple audit checkpoints. Data points are interpolated from deterministic snapshots.
              </p>
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-charcoal flex items-center">
              <ShieldCheck className="w-6 h-6 mr-3 text-brand-gold" />
              Intelligence Insights
            </h2>
            <div className="bg-brand-navy text-white rounded-3xl p-8 space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center shrink-0">
                  <Info className="w-4 h-4 text-brand-gold" />
                </div>
                <div>
                  <h4 className="font-bold text-brand-gold">Confidence Level: {report.confidence.toUpperCase()}</h4>
                  <p className="text-sm text-white/70 mt-1">This report is based on high-frequency public data points. Accuracy variance is estimated at ±3%.</p>
                </div>
              </div>

              <div className="pt-6 border-t border-white/10">
                <h4 className="font-bold mb-4">Deterministic Flags</h4>
                <ul className="space-y-3">
                  <li className="flex items-center text-sm text-white/80">
                    <div className={`w-1.5 h-1.5 rounded-full mr-3 ${report.profile.is_verified ? 'bg-success' : 'bg-brand-gold'}`} />
                    {report.profile.is_verified ? "Verified platform credentials detected." : "No verified platform credentials detected."}
                  </li>
                  <li className="flex items-center text-sm text-white/80">
                    <div className={`w-1.5 h-1.5 rounded-full mr-3 ${report.engagement_authenticity > 200 ? 'bg-success' : report.engagement_authenticity > 100 ? 'bg-brand-gold' : 'bg-danger'}`} />
                    {report.engagement_authenticity > 200 ? "High engagement authenticity; no anomalous spikes." : report.engagement_authenticity > 100 ? "Moderate engagement variance detected." : "High risk of inorganic or bot engagement."}
                  </li>
                  <li className="flex items-center text-sm text-white/80">
                    <div className={`w-1.5 h-1.5 rounded-full mr-3 ${report.content_consistency > 180 ? 'bg-success' : report.content_consistency > 100 ? 'bg-brand-gold' : 'bg-danger'}`} />
                    {report.content_consistency > 180 ? "Highly reliable posting schedule." : report.content_consistency > 100 ? "Moderate variance in posting schedule." : "Erratic or inactive posting behavior."}
                  </li>
                </ul>
              </div>
              
              <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                <p className="text-xs text-white/50 italic text-center">
                  Audit secured by Creator Credit Score Intelligence Protocol v1.0.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
