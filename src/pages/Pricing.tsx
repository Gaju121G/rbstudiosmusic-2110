// @ts-nocheck
import { Link } from 'react-router-dom';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/landing/Footer';
import { Button } from '@/components/ui/button';
import { Check, Zap, Star, Crown } from 'lucide-react';

const plans = [
  {
    name: 'Starter',
    price: '₹0',
    period: 'forever',
    description: 'Perfect for new artists getting started',
    icon: Zap,
    color: 'from-gray-500 to-gray-600',
    features: [
      'Unlimited releases',
      'Distribution to 50+ platforms',
      'Basic analytics',
      'Standard support',
      '85% royalty share',
    ],
    cta: 'Start Free',
    popular: false,
  },
  {
    name: 'Pro',
    price: '₹999',
    period: '/year',
    description: 'For serious artists ready to grow',
    icon: Star,
    color: 'from-purple-500 to-pink-500',
    features: [
      'Everything in Starter',
      'Distribution to 150+ platforms',
      'Advanced analytics & insights',
      'Priority support',
      '90% royalty share',
      'Custom release dates',
      'Pre-save campaigns',
    ],
    cta: 'Go Pro',
    popular: true,
  },
  {
    name: 'Label',
    price: '₹4,999',
    period: '/year',
    description: 'For labels and professional artists',
    icon: Crown,
    color: 'from-orange-500 to-yellow-500',
    features: [
      'Everything in Pro',
      'Unlimited artist accounts',
      'White-label dashboard',
      'Dedicated account manager',
      '100% royalty share',
      'API access',
      'Custom contracts',
      'Priority placement support',
    ],
    cta: 'Contact Sales',
    popular: false,
  },
];

const Pricing = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-16">
            <h1 className="font-display text-4xl md:text-6xl font-bold text-white mb-4">
              Simple, <span className="text-gradient">Transparent</span> Pricing
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Choose the plan that fits your needs. No hidden fees, cancel anytime.
            </p>
          </div>

          {/* Plans */}
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`relative rounded-2xl glass-morphism p-8 ${
                  plan.popular ? 'border-2 border-purple-500 scale-105' : 'border border-white/10'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full text-sm font-bold text-white">
                    Most Popular
                  </div>
                )}

                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${plan.color} flex items-center justify-center mb-6`}>
                  <plan.icon className="w-7 h-7 text-white" />
                </div>

                <h3 className="text-2xl font-bold text-white mb-2">{plan.name}</h3>
                <p className="text-gray-400 mb-4">{plan.description}</p>

                <div className="mb-6">
                  <span className="text-4xl font-bold text-white">{plan.price}</span>
                  <span className="text-gray-400">{plan.period}</span>
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, index) => (
                    <li key={`${plan.name}-feat-${index}-${feature.slice(0, 15)}`} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-300">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link to="/register">
                  <Button
                    className={`w-full py-6 ${
                      plan.popular
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700'
                        : 'bg-white/10 hover:bg-white/20'
                    }`}
                  >
                    {plan.cta}
                  </Button>
                </Link>
              </div>
            ))}
          </div>

          {/* FAQ Section */}
          <div className="mt-24 text-center">
            <h2 className="text-3xl font-bold text-white mb-4">Questions?</h2>
            <p className="text-gray-400 mb-8">
              Contact us at <a href="mailto:support@royalbanjarastudios.com" className="text-purple-400 hover:underline">support@royalbanjarastudios.com</a>
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Pricing;
