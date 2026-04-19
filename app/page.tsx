import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export default async function HomePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    redirect("/dashboard")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      <div className="absolute inset-0 z-0">
        <img
          src="/placeholder-vopjb.png"
          alt="Athletic runner at sunrise"
          className="w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/80 via-slate-900/70 to-indigo-900/80" />
      </div>

      {/* Hero Section */}
      <div className="relative z-10 container mx-auto px-4 py-16">
        <div className="text-center max-w-5xl mx-auto">
          <div className="mb-12">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 rounded-full mb-8 shadow-2xl shadow-purple-500/50">
              <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>

            <h1 className="text-6xl md:text-8xl font-black mb-8 bg-gradient-to-r from-white via-purple-200 to-pink-200 bg-clip-text text-transparent leading-tight tracking-tight">
              UNLEASH YOUR
              <br />
              <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">
                POTENTIAL
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-200 mb-12 leading-relaxed max-w-3xl mx-auto font-medium">
              Transform your body, mind, and life with our cutting-edge fitness tracking platform. Join thousands of
              athletes achieving their peak performance.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-6 justify-center mb-20">
            <Button
              asChild
              size="lg"
              className="h-16 px-12 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 hover:from-purple-700 hover:via-pink-700 hover:to-orange-700 text-white font-bold text-xl shadow-2xl shadow-purple-500/30 border-0 rounded-2xl transform hover:scale-105 transition-all duration-300"
            >
              <Link href="/auth/signup">START YOUR JOURNEY</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="h-16 px-12 border-2 border-white/30 hover:bg-white/10 backdrop-blur-sm font-bold text-xl text-white rounded-2xl transform hover:scale-105 transition-all duration-300 bg-transparent"
            >
              <Link href="/auth/login">SIGN IN</Link>
            </Button>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mt-20">
            <div className="group relative bg-white/10 backdrop-blur-md rounded-3xl p-8 shadow-2xl border border-white/20 hover:bg-white/15 transition-all duration-500 transform hover:scale-105">
              <div className="absolute inset-0 rounded-3xl overflow-hidden">
                <img
                  src="/placeholder-wfijo.png"
                  alt="Strength training"
                  className="w-full h-full object-cover opacity-20 group-hover:opacity-30 transition-opacity duration-500"
                />
              </div>
              <div className="relative z-10">
                <div className="w-16 h-16 bg-gradient-to-r from-green-400 to-emerald-500 rounded-2xl flex items-center justify-center mb-6 mx-auto shadow-lg shadow-green-500/30">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                    />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-white">STRENGTH TRACKING</h3>
                <p className="text-gray-200 text-lg leading-relaxed">
                  Log every rep, set, and weight. Track your strength gains with precision analytics and progressive
                  overload insights.
                </p>
              </div>
            </div>

            <div className="group relative bg-white/10 backdrop-blur-md rounded-3xl p-8 shadow-2xl border border-white/20 hover:bg-white/15 transition-all duration-500 transform hover:scale-105">
              <div className="absolute inset-0 rounded-3xl overflow-hidden">
                <img
                  src="/placeholder-da4un.png"
                  alt="Nutrition tracking"
                  className="w-full h-full object-cover opacity-20 group-hover:opacity-30 transition-opacity duration-500"
                />
              </div>
              <div className="relative z-10">
                <div className="w-16 h-16 bg-gradient-to-r from-orange-400 to-red-500 rounded-2xl flex items-center justify-center mb-6 mx-auto shadow-lg shadow-orange-500/30">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-white">NUTRITION MASTERY</h3>
                <p className="text-gray-200 text-lg leading-relaxed">
                  Fuel your performance with precise macro tracking, meal planning, and nutritional insights tailored to
                  your goals.
                </p>
              </div>
            </div>

            <div className="group relative bg-white/10 backdrop-blur-md rounded-3xl p-8 shadow-2xl border border-white/20 hover:bg-white/15 transition-all duration-500 transform hover:scale-105">
              <div className="absolute inset-0 rounded-3xl overflow-hidden">
                <img
                  src="/placeholder-lwh7z.png"
                  alt="Progress analytics"
                  className="w-full h-full object-cover opacity-20 group-hover:opacity-30 transition-opacity duration-500"
                />
              </div>
              <div className="relative z-10">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-400 to-cyan-500 rounded-2xl flex items-center justify-center mb-6 mx-auto shadow-lg shadow-blue-500/30">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                    />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold mb-4 text-white">SMART ANALYTICS</h3>
                <p className="text-gray-200 text-lg leading-relaxed">
                  Visualize your transformation with advanced charts, trends, and AI-powered insights to optimize your
                  training.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-32 mb-20">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-16 text-center">
              TRUSTED BY{" "}
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                CHAMPIONS
              </span>
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20">
                <div className="flex items-center mb-6">
                  <img
                    src="/placeholder-b3u8f.png"
                    alt="Sarah M."
                    className="w-16 h-16 rounded-full object-cover border-2 border-purple-400"
                  />
                  <div className="ml-4">
                    <h4 className="text-white font-bold text-lg">Sarah M.</h4>
                    <p className="text-purple-300">Marathon Runner</p>
                  </div>
                </div>
                <p className="text-gray-200 italic text-lg">
                  "This platform revolutionized my training. I've shaved 15 minutes off my marathon time!"
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20">
                <div className="flex items-center mb-6">
                  <img
                    src="/placeholder-1s64r.png"
                    alt="Mike T."
                    className="w-16 h-16 rounded-full object-cover border-2 border-orange-400"
                  />
                  <div className="ml-4">
                    <h4 className="text-white font-bold text-lg">Mike T.</h4>
                    <p className="text-orange-300">Bodybuilder</p>
                  </div>
                </div>
                <p className="text-gray-200 italic text-lg">
                  "The analytics helped me break through plateaus I've had for years. Incredible results!"
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/20">
                <div className="flex items-center mb-6">
                  <img
                    src="/placeholder-g1dqq.png"
                    alt="Emma L."
                    className="w-16 h-16 rounded-full object-cover border-2 border-green-400"
                  />
                  <div className="ml-4">
                    <h4 className="text-white font-bold text-lg">Emma L.</h4>
                    <p className="text-green-300">Yoga Instructor</p>
                  </div>
                </div>
                <p className="text-gray-200 italic text-lg">
                  "Perfect for tracking flexibility progress and mindful nutrition. Love the holistic approach!"
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
