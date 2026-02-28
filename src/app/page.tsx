import Link from 'next/link'

// Static data for better performance
const pricingPlans = [
  {
    name: 'Free',
    price: '$0',
    period: '/month',
    features: ['100 DMs/month', '1 automation', 'Basic support'],
    buttonText: 'Get Started',
    buttonStyle: 'border border-white/20'
  },
  {
    name: 'Starter',
    price: '$6',
    period: '/month',
    features: ['1,000 DMs/month', '5 automations', 'Priority support', 'Advanced analytics'],
    buttonText: 'Get Started',
    buttonStyle: 'border border-white/20'
  },
  {
    name: 'Pro',
    price: '$18',
    period: '/month',
    features: ['Unlimited DMs/month', 'Unlimited automations', '24/7 support', 'Custom features'],
    buttonText: 'Get Pro',
    buttonStyle: 'bg-gradient-to-r from-purple-600 to-blue-600',
    recommended: true
  }
]

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0f0f0f]/80 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2 font-bold text-2xl">
              <span className="bg-gradient-to-r from-purple-500 to-blue-500 bg-clip-text text-transparent">Super</span>
              <span>DM</span>
            </div>
            <div className="flex gap-4 items-center">
              <Link href="#pricing" className="text-gray-400 hover:text-white transition-colors hidden sm:block">
                Pricing
              </Link>
              <Link
                href="/login"
                className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-5 py-2 rounded-full font-medium hover:opacity-90 transition-opacity"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-sm mb-6">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                Now with Instagram API Integration
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
                Turn Every{' '}
                <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                  &quot;Link?&quot;
                </span>{' '}
                Comment Into Instant Sales
              </h1>
              <p className="text-xl text-gray-400 mb-8 max-w-lg">
                Automatically send DMs when someone comments your keyword on Instagram. Never miss a lead again.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  href="/login"
                  className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-8 py-4 rounded-full font-semibold text-lg hover:opacity-90 transition-opacity shadow-lg shadow-purple-500/25"
                >
                  Start Free Trial
                </Link>
                <button className="flex items-center gap-2 px-8 py-4 rounded-full border border-white/20 text-white font-semibold hover:bg-white/5 transition-colors">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z"/>
                  </svg>
                  Watch Demo
                </button>
              </div>
            </div>
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-3xl blur-3xl"></div>
              <div className="relative bg-gradient-to-br from-gray-900 to-black rounded-3xl border border-white/10 p-6 shadow-2xl">
                {/* Mock Dashboard UI */}
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500"></div>
                      <div>
                        <div className="text-sm font-medium">@creator_account</div>
                        <div className="text-xs text-gray-500">2.4M followers</div>
                      </div>
                    </div>
                    <div className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs">Active</div>
                  </div>
                  <div className="p-4 bg-white/5 rounded-xl">
                    <div className="text-sm text-gray-400 mb-2">Keyword Trigger</div>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1 rounded-lg bg-purple-500/20 text-purple-400 font-mono">&quot;link&quot;</span>
                      <span className="text-gray-500">→</span>
                      <span className="text-sm text-gray-300">Send DM with product link</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="p-3 bg-white/5 rounded-xl text-center">
                      <div className="text-2xl font-bold text-purple-400">1,247</div>
                      <div className="text-xs text-gray-500">DMs Sent</div>
                    </div>
                    <div className="p-3 bg-white/5 rounded-xl text-center">
                      <div className="text-2xl font-bold text-blue-400">38%</div>
                      <div className="text-xs text-gray-500">Click Rate</div>
                    </div>
                    <div className="p-3 bg-white/5 rounded-xl text-center">
                      <div className="text-2xl font-bold text-green-400">₹89K</div>
                      <div className="text-xs text-gray-500">Revenue</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Social Proof Strip */}
      <section className="py-12 border-y border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <p className="text-gray-400">Trusted by <span className="text-white font-semibold">500+</span> creators & brands</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { label: 'Total Followers', value: '50M+' },
              { label: 'DMs Automated', value: '2.1M+' },
              { label: 'Avg. Growth', value: '+127%' },
              { label: 'Time Saved', value: '40hrs/mo' },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <div className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-12">
            You&apos;re Losing Followers Every Day
          </h2>
          <div className="grid sm:grid-cols-2 gap-6">
            {[
              { icon: '💬', title: 'Missing Comments', desc: 'Hundreds of &quot;link?&quot; comments go unanswered' },
              { icon: '⏰', title: 'Slow Replies', desc: 'By the time you reply, they have moved on' },
              { icon: '🔗', title: 'Lost Link Clicks', desc: 'Every missed DM is a lost sale opportunity' },
              { icon: '😫', title: 'Manual Effort', desc: 'Spending hours copying and pasting links' },
            ].map((problem, i) => (
              <div key={i} className="p-6 rounded-2xl bg-white/5 border border-white/10">
                <div className="text-3xl mb-3">{problem.icon}</div>
                <h3 className="text-lg font-semibold mb-2">{problem.title}</h3>
                <p className="text-gray-400 text-sm">{problem.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-transparent to-purple-900/10">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">SuperDM Changes Everything</h2>
            <p className="text-gray-400">Three powerful features to supercharge your Instagram growth</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ),
                title: 'Auto DM 24/7',
                desc: 'Never sleep on your audience. Our system replies instantly, even at 3 AM.',
              },
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                  </svg>
                ),
                title: 'Increase Link Clicks',
                desc: 'Get 3x more clicks by delivering links directly to DMs within seconds.',
              },
              {
                icon: (
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                ),
                title: 'Grow Followers Faster',
                desc: 'Engaged followers become loyal fans. Build relationships at scale.',
              },
            ].map((benefit, i) => (
              <div
                key={i}
                className="group p-8 rounded-2xl bg-gradient-to-br from-gray-900 to-black border border-white/10 hover:border-purple-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-purple-500/10"
              >
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  {benefit.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{benefit.title}</h3>
                <p className="text-gray-400 leading-relaxed">{benefit.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-gray-400">Get started in under 5 minutes</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Connect Instagram',
                desc: 'Link your Instagram Business account with one click. Secure OAuth integration.',
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                ),
              },
              {
                step: '02',
                title: 'Set Keyword',
                desc: 'Choose your trigger word like "link", "price", or "info". Customize your message.',
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                ),
              },
              {
                step: '03',
                title: 'We Send DMs',
                desc: 'Sit back and watch. Every comment triggers an instant, personalized DM.',
                icon: (
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                ),
              },
            ].map((item, i) => (
              <div key={i} className="relative">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
                    {item.icon}
                  </div>
                  <span className="text-4xl font-bold text-white/10">{item.step}</span>
                </div>
                <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                <p className="text-gray-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Metrics Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-purple-900/20 to-blue-900/20">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { value: '2,314', label: 'DMs sent today', change: '+12%' },
              { value: '38%', label: 'Higher engagement', change: 'vs manual' },
              { value: '3x', label: 'Faster response', change: '0.3 seconds' },
            ].map((metric, i) => (
              <div key={i} className="text-center p-8 rounded-2xl bg-white/5 border border-white/10">
                <div className="text-5xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent mb-2">
                  {metric.value}
                </div>
                <div className="text-gray-400 mb-2">{metric.label}</div>
                <div className="text-green-400 text-sm">{metric.change}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">Simple Pricing</h2>
            <p className="text-gray-400">Start free, scale as you grow</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {pricingPlans.map((plan, index) => (
              <div
                key={index}
                className={`relative p-8 rounded-2xl bg-white/5 border ${
                  plan.recommended 
                    ? 'border-purple-500/50 bg-gradient-to-br from-purple-900/50 to-blue-900/50' 
                    : 'border-white/10'
                }`}
              >
                {plan.recommended && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <span className="px-4 py-1 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 text-sm font-medium">
                      Recommended
                    </span>
                  </div>
                )}
                <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                <div className="flex items-baseline gap-1 mb-6">
                  <span className="text-4xl font-bold">{plan.price}</span>
                  <span className="text-gray-500">{plan.period}</span>
                </div>
                <ul className="space-y-4 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-3 text-gray-300">
                      <svg className="w-5 h-5 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/login"
                  className={`block w-full py-4 rounded-full text-center font-semibold transition-opacity ${
                    plan.recommended 
                      ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:opacity-90'
                      : 'border border-white/20 text-white hover:bg-white/5'
                  }`}
                >
                  {plan.buttonText}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl sm:text-5xl font-bold mb-6">
            Stop Replying Manually.<br />
            <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              Start Scaling.
            </span>
          </h2>
          <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
            Join 500+ creators who automated their Instagram growth with SuperDM.
          </p>
          <Link
            href="/login"
            className="inline-block bg-gradient-to-r from-purple-600 to-blue-600 text-white px-12 py-5 rounded-full font-bold text-lg hover:opacity-90 transition-opacity shadow-2xl shadow-purple-500/25"
          >
            Get Started Now
          </Link>
          <p className="mt-6 text-sm text-gray-500">14-day free trial • No credit card required</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 font-bold text-xl">
            <span className="bg-gradient-to-r from-purple-500 to-blue-500 bg-clip-text text-transparent">Super</span>
            <span>DM</span>
          </div>
          <p className="text-gray-500 text-sm">
            © 2026 SuperDM. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}
