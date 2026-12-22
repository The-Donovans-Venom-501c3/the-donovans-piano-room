interface TermsOfUseContentProps {
  onOpenPrivacy?: () => void;
}

export const TermsOfUseContent = ({ onOpenPrivacy }: TermsOfUseContentProps) => (
  <div className="space-y-6">
    <div>
      <h2 className="text-3xl font-bold 3xl:text-4xl 4xl:text-5xl">
        Terms and Conditions
      </h2>
      <p className="mt-1 text-sm text-gray-600 3xl:text-base 4xl:text-lg">
        Effective Date: June 20, 2024
      </p>
    </div>

    <section>
      <h3 className="mb-2 text-xl font-semibold 3xl:text-2xl 4xl:text-3xl">
        1. Introduction
      </h3>
      <p className="text-base 3xl:text-lg 4xl:text-xl">
        Welcome to The Donovan&apos;s Piano Room (&quot;the Platform&quot;). By
        accessing or using our Platform, you agree to comply with and be bound by
        these Terms and Conditions (&quot;Terms&quot;). Please read these Terms
        carefully before using our services. These Terms govern your use of our
        e-learning software platform that teaches music and music theory,
        including all associated services, games, and tools provided by The
        Donovan&apos;s Piano Room.
      </p>
    </section>

    <section>
      <h3 className="mb-2 text-xl font-semibold 3xl:text-2xl 4xl:text-3xl">
        2. Acceptance of Terms
      </h3>
      <p className="text-base 3xl:text-lg 4xl:text-xl">
        By accessing or using the Platform, you agree to be bound by these Terms.
        If you do not agree to these Terms, please do not use the Platform.
      </p>
    </section>

    <section>
      <h3 className="mb-2 text-xl font-semibold 3xl:text-2xl 4xl:text-3xl">
        3. Changes to Terms
      </h3>
      <p className="text-base 3xl:text-lg 4xl:text-xl">
        We reserve the right to modify these Terms at any time. We will notify you
        of any changes by posting the new Terms on the Platform. Your continued
        use of the Platform after such changes indicates your acceptance of the
        new Terms.
      </p>
    </section>

    <section>
      <h3 className="mb-2 text-xl font-semibold 3xl:text-2xl 4xl:text-3xl">
        4. Use of the Platform
      </h3>
      <ul className="list-disc space-y-2 pl-5 text-base 3xl:text-lg 4xl:text-xl">
        <li>
          <strong>Eligibility:</strong> You must be at least 13 years old to use
          the Platform. If you are under 18, you may only use the Platform under
          the supervision of a parent or legal guardian.
        </li>
        <li>
          <strong>Account Registration:</strong> You may need to create an account
          to access certain features of the Platform. You agree to provide
          accurate and complete information during registration and to keep this
          information up to date. You are responsible for maintaining the
          confidentiality of your account information and for all activities that
          occur under your account. Notify us immediately of any unauthorized use
          of your account.
        </li>
        <li>
          <strong>Prohibited Conduct:</strong> You agree not to use the Platform for
          any unlawful purpose or in any way that might harm, disrupt, or impair the
          Platform.
        </li>
        <li>
          <strong>License:</strong> We grant you a non-exclusive,
          non-transferable license to use the Platform in accordance with these
          Terms.
        </li>
      </ul>
    </section>

    <section>
      <h3 className="mb-2 text-xl font-semibold 3xl:text-2xl 4xl:text-3xl">
        5. Services
      </h3>
      <ul className="list-disc space-y-2 pl-5 text-base 3xl:text-lg 4xl:text-xl">
        <li>
          <strong>Educational Content:</strong> The Platform provides educational
          content related to music and music theory. This includes games and
          tools to aid in learning and organization.
        </li>
        <li>
          <strong>Updates and Changes:</strong> We reserve the right to modify or
          discontinue any aspect of the Platform at any time without notice.
        </li>
      </ul>
    </section>

    <section>
      <h3 className="mb-2 text-xl font-semibold 3xl:text-2xl 4xl:text-3xl">
        6. Payments and Subscriptions
      </h3>
      <ul className="list-disc space-y-2 pl-5 text-base 3xl:text-lg 4xl:text-xl">
        <li>
          <strong>Fees:</strong> Some features of the Platform may require payment
          of fees. All fees are non-refundable except as required by law.
        </li>
        <li>
          <strong>Subscriptions:</strong> If you subscribe to any of our services,
          your subscription will automatically renew at the end of each
          subscription period unless you cancel it before the renewal date.
        </li>
      </ul>
    </section>

    <section>
      <h3 className="mb-2 text-xl font-semibold 3xl:text-2xl 4xl:text-3xl">
        7. Intellectual Property
      </h3>
      <p className="text-base 3xl:text-lg 4xl:text-xl">
        All content on the Platform, including text, graphics, logos, and
        software, is the property of The Donovan&apos;s Piano Room or its content
        suppliers and is protected by intellectual property laws. You may not use
        any content from the Platform without our express written permission.
      </p>
    </section>

    <section>
      <h3 className="mb-2 text-xl font-semibold 3xl:text-2xl 4xl:text-3xl">
        8. Privacy
      </h3>
      <p className="text-base 3xl:text-lg 4xl:text-xl">
        Your privacy is important to us. Please review our{" "}
        {onOpenPrivacy ? (
          <button
            type="button"
            onClick={onOpenPrivacy}
            className="text-primary-purple underline"
          >
            Privacy Policy
          </button>
        ) : (
          "Privacy Policy"
        )}{" "}
        to understand how we collect, use, and protect your personal
        information.
      </p>
    </section>

    <section>
      <h3 className="mb-2 text-xl font-semibold 3xl:text-2xl 4xl:text-3xl">
        9. Disclaimers
      </h3>
      <p className="text-base 3xl:text-lg 4xl:text-xl">
        The Platform is provided on an &quot;as is&quot; and &quot;as
        available&quot; basis. We make no warranties, express or implied,
        regarding the Platform&apos;s operation or the information, content, or
        materials included on the Platform.
      </p>
    </section>

    <section>
      <h3 className="mb-2 text-xl font-semibold 3xl:text-2xl 4xl:text-3xl">
        10. Limitation of Liability
      </h3>
      <p className="text-base 3xl:text-lg 4xl:text-xl">
        To the fullest extent permitted by law, The Donovan&apos;s Piano Room
        shall not be liable for any damages of any kind arising from the use of
        the Platform, including, but not limited to, direct, indirect,
        incidental, punitive, and consequential damages.
      </p>
    </section>

    <section>
      <h3 className="mb-2 text-xl font-semibold 3xl:text-2xl 4xl:text-3xl">
        11. Governing Law
      </h3>
      <p className="text-base 3xl:text-lg 4xl:text-xl">
        These Terms are governed by and construed in accordance with the laws of
        [Your Country/State], without regard to its conflict of law principles.
      </p>
    </section>

    <section>
      <h3 className="mb-2 text-xl font-semibold 3xl:text-2xl 4xl:text-3xl">
        12. Contact Us
      </h3>
      <p className="text-base 3xl:text-lg 4xl:text-xl">
        If you have any questions about these Terms, please contact us at{" "}
        <a
          href="mailto:support@thedonovan.org"
          className="text-primary-purple underline"
        >
          support@thedonovan.org
        </a>
        .
      </p>
    </section>

    <p className="border-t pt-4 text-sm text-gray-600 3xl:text-base">
      Copyright © 2026 The Donovan&apos;s Piano Room. Powered by The
      Donovan&apos;s Venom, a 501(c)(3) nonprofit organization.
    </p>
  </div>
);

export default TermsOfUseContent;