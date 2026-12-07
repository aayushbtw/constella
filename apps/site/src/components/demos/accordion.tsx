import * as stylex from "@stylexjs/stylex";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/primitives/accordion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/primitives/card";
import { colors, radii, space, strokes } from "@/lib/constella/tokens.stylex";
import { DemoRow } from "~/components/demos/frame";

const styles = stylex.create({
  stage: { width: "100%" },
  root: { maxWidth: "100%", width: 512 },
  bordered: {
    borderBlockColor: colors.border,
    borderBlockStyle: "solid",
    borderBlockWidth: strokes.border,
    borderInlineColor: colors.border,
    borderInlineStyle: "solid",
    borderInlineWidth: strokes.border,
    borderStartStartRadius: radii.lg,
    borderStartEndRadius: radii.lg,
    borderEndStartRadius: radii.lg,
    borderEndEndRadius: radii.lg,
  },
  inset: { paddingInline: space.md },
  card: { maxWidth: "100%", width: 384 },
});

interface Question {
  answer: string;
  disabled?: boolean;
  question: string;
  value: string;
}

function Questions({ items }: { items: Question[] }) {
  return items.map((item) => (
    <AccordionItem disabled={item.disabled} key={item.value} value={item.value}>
      <AccordionTrigger>{item.question}</AccordionTrigger>
      <AccordionContent>{item.answer}</AccordionContent>
    </AccordionItem>
  ));
}

const orders: Question[] = [
  {
    answer:
      "We offer standard (5-7 days), express (2-3 days), and overnight shipping. Free shipping on international orders.",
    question: "What are your shipping options?",
    value: "shipping",
  },
  {
    answer:
      "Returns accepted within 30 days. Items must be unused and in original packaging. Refunds processed within 5-7 business days.",
    question: "What is your return policy?",
    value: "returns",
  },
  {
    answer:
      "Reach us via email, live chat, or phone. We respond within 24 hours during business days.",
    question: "How can I contact customer support?",
    value: "support",
  },
];

function AccordionDemo() {
  return (
    <DemoRow sx={styles.stage}>
      <Accordion
        aria-label="Orders"
        defaultValue={["shipping"]}
        sx={styles.root}
      >
        <Questions items={orders} />
      </Accordion>
    </DemoRow>
  );
}

const settings: Question[] = [
  {
    answer:
      "Manage how you receive notifications. You can enable email alerts for updates or push notifications for mobile devices.",
    question: "Notification Settings",
    value: "notifications",
  },
  {
    answer:
      "Control your privacy settings and security preferences. Enable two-factor authentication, manage connected devices, review active sessions, and configure data sharing preferences. You can also download your data or delete your account.",
    question: "Privacy & Security",
    value: "privacy",
  },
  {
    answer:
      "View your current plan, payment history, and upcoming invoices. Update your payment method, change your subscription tier, or cancel your subscription.",
    question: "Billing & Subscription",
    value: "billing",
  },
];

function AccordionMultipleDemo() {
  return (
    <DemoRow sx={styles.stage}>
      <Accordion
        aria-label="Settings"
        defaultValue={["notifications"]}
        multiple
        sx={styles.root}
      >
        <Questions items={settings} />
      </Accordion>
    </DemoRow>
  );
}

const plans: Question[] = [
  {
    answer:
      "We offer monthly and annual subscription plans. Billing is charged at the beginning of each cycle, and you can cancel anytime. All plans include automatic backups, 24/7 support, and unlimited team members.",
    question: "How does billing work?",
    value: "billing",
  },
  {
    answer:
      "Yes. We use end-to-end encryption, SOC 2 Type II compliance, and regular third-party security audits. All data is encrypted at rest and in transit using industry-standard protocols.",
    question: "Is my data secure?",
    value: "security",
  },
  {
    answer:
      "We integrate with 500+ popular tools, including chat, CRM and automation apps. You can also build custom integrations using our REST API and webhooks.",
    question: "What integrations do you support?",
    value: "integration",
  },
];

function AccordionBordersDemo() {
  return (
    <DemoRow sx={styles.stage}>
      <Accordion
        aria-label="Plans"
        defaultValue={["billing"]}
        sx={[styles.root, styles.bordered]}
      >
        {plans.map((item) => (
          <AccordionItem key={item.value} sx={styles.inset} value={item.value}>
            <AccordionTrigger>{item.question}</AccordionTrigger>
            <AccordionContent>{item.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </DemoRow>
  );
}

const account: Question[] = [
  {
    answer:
      "انقر على 'نسيت كلمة المرور' في صفحة تسجيل الدخول، أدخل عنوان بريدك الإلكتروني، وسنرسل لك رابطًا لإعادة تعيين كلمة المرور. سينتهي صلاحية الرابط خلال 24 ساعة.",
    question: "كيف يمكنني إعادة تعيين كلمة المرور؟",
    value: "item-1",
  },
  {
    answer:
      "نعم، يمكنك ترقية أو تخفيض خطتك في أي وقت من إعدادات حسابك. ستظهر التغييرات في دورة الفوترة التالية.",
    question: "هل يمكنني تغيير خطة الاشتراك الخاصة بي؟",
    value: "item-2",
  },
  {
    answer:
      "نقبل جميع بطاقات الائتمان الرئيسية والمحافظ الرقمية والتحويلات المصرفية. تتم معالجة جميع المدفوعات بأمان من خلال شركاء الدفع لدينا.",
    question: "ما هي طرق الدفع التي تقبلونها؟",
    value: "item-3",
  },
];

function AccordionRtlDemo() {
  return (
    <DemoRow dir="rtl" lang="ar" sx={styles.stage}>
      <Accordion aria-label="الحساب" defaultValue={["item-1"]} sx={styles.root}>
        <Questions items={account} />
      </Accordion>
    </DemoRow>
  );
}

const history: Question[] = [
  {
    answer:
      "Yes, you can view your complete account history including all transactions, plan changes, and support tickets in the Account History section of your dashboard.",
    question: "Can I access my account history?",
    value: "history",
  },
  {
    answer:
      "This section contains information about premium features. Upgrade your plan to access this content.",
    disabled: true,
    question: "Premium feature information",
    value: "premium",
  },
  {
    answer:
      "You can update your email address in your account settings. You'll receive a verification email at your new address to confirm the change.",
    question: "How do I update my email address?",
    value: "email",
  },
];

function AccordionDisabledDemo() {
  return (
    <DemoRow sx={styles.stage}>
      <Accordion aria-label="Account" sx={styles.root}>
        <Questions items={history} />
      </Accordion>
    </DemoRow>
  );
}

const subscription: Question[] = [
  {
    answer:
      "We offer three subscription tiers: Starter ($9/month), Professional ($29/month), and Enterprise ($99/month). Each plan includes increasing storage limits, API access, priority support, and team collaboration features.",
    question: "What subscription plans do you offer?",
    value: "plans",
  },
  {
    answer:
      "Billing occurs automatically at the start of each billing cycle. We accept all major credit cards, digital wallets, and ACH transfers for enterprise customers. You'll receive an invoice via email after each payment.",
    question: "How does billing work?",
    value: "billing",
  },
  {
    answer:
      "You can cancel your subscription anytime from your account settings. There are no cancellation fees or penalties. Your access will continue until the end of your current billing period.",
    question: "How do I cancel my subscription?",
    value: "cancel",
  },
];

function AccordionCardDemo() {
  return (
    <DemoRow sx={styles.stage}>
      <Card sx={styles.card}>
        <CardHeader>
          <CardTitle>Subscription & Billing</CardTitle>
          <CardDescription>
            Common questions about your account, plans, payments and
            cancellations.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion aria-label="Subscription" defaultValue={["plans"]}>
            <Questions items={subscription} />
          </Accordion>
        </CardContent>
      </Card>
    </DemoRow>
  );
}

export {
  AccordionBordersDemo,
  AccordionCardDemo,
  AccordionDemo,
  AccordionDisabledDemo,
  AccordionMultipleDemo,
  AccordionRtlDemo,
};
