import Image from "next/image";
import Link from "next/link";
import styles from "./Splash.module.css";

export default function Splash() {
  return (
    <div className={styles.page}>
      <div className={styles.splash}>
        <header>
          <div className={styles.brand}><span className={styles.monogram}>PN<span>.</span></span><span className={styles.identity}>Patrick Novick<small>Metro Associates</small></span></div>
          <nav aria-label="Contact Patrick">
            <Link className={styles.about} href="/profile#about">About Patrick</Link>
            <a className={styles.contact} href="mailto:patrick@metroassoc.com?subject=Recruiting%20inquiry">Get in touch <span aria-hidden="true">↗</span></a>
          </nav>
        </header>
        <main>
          <section className={styles.hero} aria-labelledby="name">
            <div className={styles.intro}>
              <div className={styles.eyebrow}>Engineering &amp; construction recruiter</div>
              <h1 id="name">Patrick<br/>Novick<span>.</span></h1>
              <p>I help engineers, inspectors and project leaders find their next role, and help hiring managers find the right person for the job.</p>
              <div className={styles.actions}>
                <a className={styles.primary} href="https://careers.topechelon.com/portals/3a7f6fd3-7cf7-447c-a20f-2354eb2031df">View open jobs <span aria-hidden="true">↗</span></a>
                <a className={styles.secondary} href="mailto:patrick@metroassoc.com?subject=Hiring%20for%20my%20team">I’m hiring <span aria-hidden="true">→</span></a>
              </div>
              <div className={styles.note}><span aria-hidden="true">✓</span> Always free for job seekers</div>
            </div>
            <figure>
              <div className={styles.arch} aria-hidden="true"></div>
              <div className={styles.photo}><Image src="/ChatGPT-Image.webp" alt="Patrick Novick in a dark suit and red tie" width={1024} height={1536} sizes="(max-width: 760px) 320px, 45vw" preload /></div>
              <Link className={styles.film} href="/profile#about" aria-label="Learn about Patrick and find the Metro Associates introduction">
                <span className={styles.play} aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path fill="currentColor" d="M5 4H20V19H17V9L5 21L3 19L15 7H5Z"/></svg></span>
                <span><small>About Patrick</small>Meet the recruiter</span>
              </Link>
            </figure>
          </section>
          <section className={styles.numbers} aria-label="Recruiting experience">
            <div><strong>35<span>+</span></strong>Years in recruiting</div>
            <div><strong>500<span>+</span></strong>Successful placements</div>
            <div><strong>8</strong>U.S. metro markets</div>
            <div><strong>100 <i>&amp;</i> 500</strong>Fortune recruiting focus</div>
          </section>
          <footer aria-label="Specialties">
            <Link href="/dot-transportation-recruiter"><span>DOT &amp; Transportation</span></Link><Link href="/civil-engineering-recruiter"><span>Civil Engineering</span></Link><Link href="/construction-inspection-recruiter"><span>Construction Inspection</span></Link><Link href="/mep-recruiter"><span>MEP Engineering</span></Link><Link href="/government-defense-recruiter"><span>Government &amp; Defense</span></Link>
          </footer>
        </main>
      </div>
    </div>
  );
}
