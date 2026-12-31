import LegalPage from "@/components/LegalPage";

const Privacy = () => (
  <LegalPage title="Privacy Policy" updated="31 December 2026">
    <p>
      STEMbee ("we", "us") runs online classes and workshops in coding, robotics and artificial intelligence for
      children. This policy explains what information we collect through thestembee.com, why, and the choices you have.
      Because our students are children, a parent or guardian manages each child's account and information.
    </p>

    <h2>Information we collect</h2>
    <ul>
      <li><strong>Parent or guardian account:</strong> name, email address, phone number, and a password (stored only in encrypted form). If you sign in with Google, we receive your name, email address and profile picture from Google.</li>
      <li><strong>Children you add:</strong> name, date of birth, grade, school, city and country.</li>
      <li><strong>Learning records:</strong> course enrollments, class attendance (present, late or absent) and workshop registrations.</li>
      <li><strong>Bookings:</strong> details you enter when booking a free trial class or registering for a workshop, including the child's age, grade and coding experience, and your consent.</li>
      <li><strong>Technical information:</strong> your browser stores a sign-in session and your light or dark theme choice so the site works. We do not use advertising cookies.</li>
    </ul>

    <h2>How we use it</h2>
    <ul>
      <li>To run classes, workshops and trial sessions, and to keep track of each child's attendance and progress.</li>
      <li>To show parents their own children's records, and teachers the records of students in their own classes.</li>
      <li>To send booking confirmations, enrollment updates, sign-up confirmations and password-reset emails.</li>
      <li>To contact you about your child's classes.</li>
    </ul>
    <p>We do not sell personal information, and we do not use children's information for advertising.</p>

    <h2>Who can see it</h2>
    <ul>
      <li>A parent sees only their own children's records. A student with their own login sees only their own records.</li>
      <li>A teacher sees only the students and attendance for the classes they teach.</li>
      <li>STEMbee administrators can see all records in order to run the school.</li>
    </ul>
    <p>These rules are enforced by our database itself, not only by the website.</p>

    <h2>Service providers</h2>
    <p>We use trusted providers to run the service, who process information only on our behalf:</p>
    <ul>
      <li><strong>Supabase</strong> stores our database and handles sign-in.</li>
      <li><strong>Resend</strong> delivers our emails.</li>
      <li><strong>Google</strong>, if you choose to sign in with your Google account.</li>
      <li><strong>Zoom</strong>, where online classes take place.</li>
      <li><strong>Formspree</strong> receives messages sent through our contact and services forms.</li>
    </ul>

    <h2>How long we keep it</h2>
    <p>
      We keep account and learning records while your account is active. Trial booking and workshop records are kept
      for up to two years so we can follow up and plan classes. You can ask us to delete your information at any time.
    </p>

    <h2>Your choices</h2>
    <p>
      You can update your profile and your children's details from your dashboard. To get a copy of your information,
      correct something you cannot edit yourself, or delete your account and your children's records, email us at{" "}
      <a href="mailto:support@thestembee.com" className="font-semibold text-primary hover:underline">support@thestembee.com</a>.
      We will respond within 30 days.
    </p>

    <h2>Security</h2>
    <p>
      Information is sent over encrypted connections, passwords are never stored in readable form, and access to every
      record is restricted as described above. No system is perfectly secure, so please keep your password private.
    </p>

    <h2>Changes</h2>
    <p>If we change this policy, we will update the date at the top of this page.</p>

    <h2>Contact</h2>
    <p>
      STEMbee, Islamabad, Pakistan ·{" "}
      <a href="mailto:support@thestembee.com" className="font-semibold text-primary hover:underline">support@thestembee.com</a>
    </p>
  </LegalPage>
);

export default Privacy;
