import { Link } from "react-router-dom";
import LegalPage from "@/components/LegalPage";

const Terms = () => (
  <LegalPage title="Terms of Service" updated="31 December 2026">
    <p>
      These terms apply when you use thestembee.com and STEMbee's classes and workshops. By creating an account or
      booking a class, you agree to them. If you do not agree, please do not use the service.
    </p>

    <h2>Accounts</h2>
    <ul>
      <li>Accounts are for parents and guardians, teachers and staff. A child may have a login only if a parent or STEMbee sets one up.</li>
      <li>You must give accurate information and keep your password private. You are responsible for activity on your account.</li>
      <li>You may add only children you are the parent or legal guardian of, and you confirm you have the right to share their details with us.</li>
    </ul>

    <h2>Classes, workshops and trial sessions</h2>
    <ul>
      <li>An enrollment request is confirmed only when STEMbee approves it. Batches have limited places.</li>
      <li>Workshops have a fixed number of seats. When a workshop is full, new registrations join a waiting list, and we will let you know if a seat becomes available.</li>
      <li>Free trial classes are limited to a small number of bookings per family. Please book a time your child can attend.</li>
      <li>Class times are shown in your chosen time zone. Please join on time; missed classes may not be repeated.</li>
    </ul>

    <h2>Fees</h2>
    <p>
      Trial classes and free workshops are free. Fees for paid courses and workshops are agreed with you before
      enrollment is confirmed.
    </p>

    <h2>Behaviour in class</h2>
    <p>
      We expect students, parents and teachers to be respectful. We may remove a student from a class or close an
      account in cases of abusive or disruptive behaviour, after speaking with the parent.
    </p>

    <h2>Content</h2>
    <p>
      Our lessons, materials and website content belong to STEMbee and are for your family's personal learning only.
      Projects your child creates in class belong to your child.
    </p>

    <h2>Availability</h2>
    <p>
      We work to keep the website and classes running smoothly, but we cannot promise they will always be available
      or free of errors. We may change or end features, courses or workshops, and will tell enrolled families in good
      time.
    </p>

    <h2>Liability</h2>
    <p>
      To the extent the law allows, STEMbee is not responsible for indirect losses arising from use of the service.
      Nothing in these terms limits rights you have under the law.
    </p>

    <h2>Privacy</h2>
    <p>
      How we handle your and your children's information is explained in our{" "}
      <Link to="/privacy" className="font-semibold text-primary hover:underline">Privacy Policy</Link>.
    </p>

    <h2>Changes and contact</h2>
    <p>
      We may update these terms; the date at the top shows when. Questions:{" "}
      <a href="mailto:support@thestembee.com" className="font-semibold text-primary hover:underline">support@thestembee.com</a>.
    </p>
  </LegalPage>
);

export default Terms;
