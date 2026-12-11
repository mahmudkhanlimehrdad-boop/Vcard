import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
} from 'lucide-react';
import type { PlanId, UserProfile } from '../types';
import { PLAN_LIST } from '../lib/plans';
import {
  activePaymentGateway,
  checkoutPlanWithGateway,
} from '../lib/payment/gateway';
import { toPersianDigits } from '../lib/slug';

interface PricingPageProps {
  userProfile: UserProfile | null;
  onRequireAuth: () => void;
  onPlanUpdated: () => Promise<void>;
  onBack: () => void;
}

export const PricingPage: React.FC<PricingPageProps> = ({
  userProfile,
  onRequireAuth,
  onPlanUpdated,
  onBack,
}) => {
  const [processingPlan, setProcessingPlan] = useState<PlanId | null>(null);
  const [receiptMsg, setReceiptMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const currentPlanId: PlanId = userProfile?.plan ?? 'free';

  const handleSelectPlan = async (planId: PlanId) => {
    setErrorMsg(null);
    setReceiptMsg(null);

    if (!userProfile) {
      onRequireAuth();
      return;
    }

    if (planId === currentPlanId) {
      return;
    }

    setProcessingPlan(planId);
    try {
      const result = await checkoutPlanWithGateway(userProfile.uid, planId, {
        email: userProfile.email,
        mobile: userProfile.phoneNumber,
      });

      if (!result.success) {
        setErrorMsg(result.errorMessage || 'عملیات پرداخت ناموفق بود.');
        return;
      }

      if (result.redirectUrl) {
        window.location.assign(result.redirectUrl);
        return;
      }

      await onPlanUpdated();
      const refText = result.refId
        ? ` · کد پیگیری: ${toPersianDigits(result.refId)}`
        : '';
      setReceiptMsg(`حساب شما با موفقیت به پلن انتخابی ارتقا یافت${refText}`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'خطا در ثبت اشتراک رخ داد.'
      );
    } finally {
      setProcessingPlan(null);
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <button
            type="button"
            onClick={onBack}
            className="text-xs font-semibold text-teal-700 dark:text-teal-400 inline-flex items-center gap-1 hover:underline"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            بازگشت به کارت‌نگار
          </button>
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-zinc-50 text-balance">
            تعرفه‌ها و پلن‌های کارت‌نگار
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-300">
            با پلن رایگان شروع کنید و هر زمان نیاز به قالب‌های سه‌بعدی، چاپ حرفه‌ای و آمار دقیق داشتید ارتقا دهید.
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 text-xs space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-zinc-200">
            <CreditCard className="w-4 h-4 text-teal-700 dark:text-teal-400" />
            <span>{activePaymentGateway.displayNameFa}</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-zinc-400">
            ساختار پرداخت جدا از هسته و آماده اتصال مستقیم به زرین‌پال
          </p>
        </div>
      </div>

      {receiptMsg && (
        <div
          role="status"
          className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 text-sm font-semibold flex items-center gap-2.5"
        >
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{receiptMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-sm"
        >
          {errorMsg}
        </div>
      )}

      {/* Three Plans Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
        {PLAN_LIST.map((plan) => {
          const isCurrent = userProfile && currentPlanId === plan.id;
          const isBusy = processingPlan === plan.id;

          return (
            <section
              key={plan.id}
              className={`p-5 sm:p-7 rounded-3xl flex flex-col justify-between gap-6 border transition-colors ${
                plan.highlighted
                  ? 'bg-slate-900 dark:bg-zinc-900 text-white border-teal-600 shadow-lg'
                  : 'bg-white dark:bg-zinc-900/80 text-slate-900 dark:text-zinc-100 border-stone-200 dark:border-zinc-800'
              }`}
            >
              <div className="space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-black">{plan.nameFa}</h2>
                    <p
                      className={`text-xs mt-1 leading-relaxed ${
                        plan.highlighted
                          ? 'text-slate-300'
                          : 'text-slate-500 dark:text-zinc-400'
                      }`}
                    >
                      {plan.taglineFa}
                    </p>
                  </div>
                  {plan.highlighted && (
                    <span className="text-[11px] font-bold text-teal-300 whitespace-nowrap">
                      پیشنهادی
                    </span>
                  )}
                </div>

                <div className="pt-2 border-t border-current/10">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-black tabular-nums-fa">
                      {plan.priceLabelFa}
                    </span>
                    {plan.priceMonthlyToman > 0 && (
                      <span
                        className={`text-xs ${
                          plan.highlighted
                            ? 'text-slate-300'
                            : 'text-slate-500 dark:text-zinc-400'
                        }`}
                      >
                        / ماهانه
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-xs mt-1.5 font-medium ${
                      plan.highlighted
                        ? 'text-teal-300'
                        : 'text-teal-700 dark:text-teal-400'
                    }`}
                  >
                    {plan.limitsSummaryFa}
                  </p>
                </div>

                <ul className="space-y-2.5 text-xs sm:text-sm">
                  {plan.featuresFa.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <Check
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          plan.highlighted
                            ? 'text-teal-400'
                            : 'text-teal-700 dark:text-teal-400'
                        }`}
                      />
                      <span
                        className={
                          plan.highlighted
                            ? 'text-slate-100'
                            : 'text-slate-700 dark:text-zinc-300'
                        }
                      >
                        {feat}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={Boolean(isCurrent) || isBusy}
                onClick={() => handleSelectPlan(plan.id)}
                className={`w-full px-5 py-3 min-h-[48px] rounded-xl text-sm font-bold transition-colors disabled:opacity-60 ${
                  isCurrent
                    ? 'bg-emerald-600/20 text-emerald-500 border border-emerald-500/40 cursor-default'
                    : plan.highlighted
                    ? 'bg-teal-600 hover:bg-teal-500 text-white'
                    : 'bg-slate-900 hover:bg-slate-800 dark:bg-zinc-100 dark:hover:bg-white text-white dark:text-slate-900'
                }`}
              >
                {isBusy
                  ? 'در حال اتصال به درگاه...'
                  : isCurrent
                  ? 'پلن فعال فعلی شما'
                  : !userProfile
                  ? 'ورود و انتخاب پلن'
                  : plan.priceMonthlyToman === 0
                  ? 'تغییر به پلن رایگان'
                  : `پرداخت و ارتقا به ${plan.nameFa}`}
              </button>
            </section>
          );
        })}
      </div>

      {/* ZarinPal Interface Architecture Info */}
      <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-stone-200 dark:border-zinc-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-teal-700 dark:text-teal-400 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <h3 className="font-bold text-slate-900 dark:text-zinc-100">
              معماری آماده اتصال به زرین‌پال (PaymentGateway Interface)
            </h3>
            <p className="text-slate-600 dark:text-zinc-400 leading-relaxed">
              تراکنش‌ها در کالکشن <span dir="ltr">paymentTransactions</span> ثبت شده و منطق پرداخت از طریق رابط <span dir="ltr">PaymentGateway</span> جدا شده است تا با افزودن Merchant ID زرین‌پال در سرور، بلافاصله به درگاه واقعی متصل شود.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};
