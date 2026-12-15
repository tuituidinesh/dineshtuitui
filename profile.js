"use strict";

const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;"
})[character]);

const directChild = (parent, name) =>
  Array.from(parent.children).find((element) => element.tagName === name) || null;

const text = (parent, name) => directChild(parent, name)?.textContent.trim() || "";

const items = (parent, sectionName) =>
  Array.from(directChild(parent, sectionName)?.children || []);

const icon = (name) => {
  const paths = {
    code: '<path d="m8 17-5-5 5-5m8 10 5-5-5-5m-2-9-4 18"/>',
    briefcase: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m-13 5h18m-11 0v2h4v-2"/>',
    pin: '<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    tools: '<path d="M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4L14 13l-3-3 3.7-3.7Z"/>',
    network: '<circle cx="12" cy="5" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="m11 7-5 9m7-9 5 9M7 18h10"/>',
    branch: '<circle cx="6" cy="4" r="2"/><circle cx="6" cy="20" r="2"/><circle cx="18" cy="16" r="2"/><path d="M6 6v12m12-4a6 6 0 0 0-6-6H9"/>',
    sparkles: '<path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Zm7 11 1 2.5 2.5 1-2.5 1L19 21l-1-2.5-2.5-1 2.5-1L19 14ZM5 2l1 2.5L8.5 5.5 6 6.5 5 9 4 6.5 1.5 5.5 4 4.5 5 2Z"/>',
    graduation: '<path d="m2 10 10-5 10 5-10 5-10-5Zm4 2v5c3.5 3 8.5 3 12 0v-5M22 10v6"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="m8.2 13-1.2 9 5-3 5 3-1.2-9"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    linkedin: '<path d="M7 9v12M7 5.5v.1M11 21v-7a5 5 0 0 1 10 0v7m-10-7v7"/>'
  };
  if (!paths[name]) throw new Error(`Unknown icon: ${name}`);
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;
};

const skillIcon = (name) => {
  if (/database/i.test(name)) return "database";
  if (/service|integration/i.test(name)) return "network";
  if (/version control/i.test(name)) return "branch";
  if (/engineering|delivery|collaboration/i.test(name)) return "tools";
  if (/ai/i.test(name)) return "sparkles";
  return "code";
};

function safeLinkedInUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && url.hostname === "www.linkedin.com" ? url.href : "";
  } catch {
    return "";
  }
}

function renderProfile(xml) {
  const documentXml = new DOMParser().parseFromString(xml, "application/xml");
  if (documentXml.querySelector("parsererror") || documentXml.documentElement.tagName !== "profile") {
    throw new Error("profile.xml is not valid profile data.");
  }

  const root = documentXml.documentElement;
  const identity = directChild(root, "identity");
  if (!identity) throw new Error("profile.xml is missing the identity section.");

  const name = text(identity, "name");
  const role = text(identity, "role");
  const [jobTitle, ...employerParts] = role.split(" at ");
  const employer = employerParts.join(" at ");
  const location = text(identity, "location");
  const intro = text(identity, "intro");
  const introLead = [`I’m ${name}, `, `I'm ${name}, `].find((lead) => intro.startsWith(lead));
  const heroIntro = introLead
    ? `${intro.charAt(introLead.length).toUpperCase()}${intro.slice(introLead.length + 1)}`
    : intro;
  const skillNames = items(root, "skills").flatMap((group) =>
    items(group, "items").map((skill) => skill.textContent.trim()));
  const featuredSkills = [".NET", "SQL Server", "AI Agents"]
    .filter((skill) => skillNames.includes(skill))
    .map((skill) => `<span class="stack-pill">${escapeHtml(skill)}</span>`)
    .join("");
  const experienceYears = (intro.match(/\b\d+\+?\s+years?\b/i) || [""])[0];
  const email = text(identity, "email");
  const linkedin = safeLinkedInUrl(text(identity, "linkedin"));
  const focusIcons = ["code", "database", "tools"];
  const focusCards = items(root, "focus").map((item, index) => `
    <article class="focus-card">
      <div class="focus-card-top">
        <span class="focus-mark">${escapeHtml(text(item, "mark"))}</span>
        <span class="focus-icon">${icon(focusIcons[index % focusIcons.length])}</span>
      </div>
      <div>
        <h3>${escapeHtml(text(item, "title"))}</h3>
        <p>${escapeHtml(text(item, "description"))}</p>
      </div>
    </article>`).join("");
  const skillGroups = items(root, "skills").map((group) => `
    <div class="skill-group">
      <h3>${icon(skillIcon(text(group, "name")))}${escapeHtml(text(group, "name"))}</h3>
      <ul>${items(group, "items").map((skill) => `<li>${escapeHtml(skill.textContent.trim())}</li>`).join("")}</ul>
    </div>`).join("");
  const experience = items(root, "experience").map((job) => `
    <article class="resume-item">
      <div class="resume-date">${escapeHtml(text(job, "dates"))}</div>
      <div>
        <h3>${escapeHtml(text(job, "title"))}</h3>
        <p class="resume-place">${escapeHtml(text(job, "organization"))} · ${escapeHtml(text(job, "location"))}</p>
        <p class="resume-desc">${escapeHtml(text(job, "description"))}</p>
      </div>
    </article>`).join("");
  const education = items(root, "education").map((entry) => `
    <li><strong>${escapeHtml(text(entry, "degree"))}</strong><span>${escapeHtml(text(entry, "school"))} · ${escapeHtml(text(entry, "years"))}</span></li>`).join("");
  const certifications = items(root, "certifications").map((entry) =>
    `<li><strong>${escapeHtml(entry.textContent.trim())}</strong></li>`).join("");
  const languages = items(root, "languages").map((entry) =>
    `<li><strong>${escapeHtml(text(entry, "name"))}</strong><span>${escapeHtml(text(entry, "level"))}</span></li>`).join("");

  document.title = `${name} — ${jobTitle}`;
  document.querySelector('meta[name="description"]').content = text(identity, "intro");
  document.querySelector("#brand").innerHTML = `${escapeHtml(name)}<span> / ${escapeHtml(jobTitle)}</span>`;
  document.querySelector("#profile-content").innerHTML = `
    <section class="wrap hero" id="home">
      <div>
        <p class="hero-kicker">Software development</p>
        <h1 class="hero-name">${escapeHtml(name)}</h1>
        <p class="hero-role">
          <span>${icon("briefcase")}${escapeHtml(jobTitle)}</span>
          <span>${icon("pin")}${escapeHtml(location)}</span>
        </p>
        <p class="hero-tagline">${escapeHtml(text(identity, "headline"))}</p>
        <p class="hero-copy">${escapeHtml(heroIntro)}</p>
        <div class="hero-actions">
          <a class="button" href="#experience">View experience <span aria-hidden="true">↓</span></a>
          <a class="text-link" href="mailto:${escapeHtml(email)}">Get in touch</a>
        </div>
      </div>
      <aside class="profile-visual" aria-label="Developer profile snapshot">
        <div class="profile-card">
          <div class="profile-card-head">
            <span class="profile-card-status">Career snapshot</span>
            <span>${escapeHtml(location.split(",").slice(-1)[0].trim())}</span>
          </div>
          <div class="experience-highlight">
            <strong>${escapeHtml(experienceYears)}</strong>
            <span>building and supporting business software</span>
          </div>
          <div class="profile-card-main">
            <p class="card-kicker">CURRENT ROLE</p>
            <h2>${escapeHtml(jobTitle)}</h2>
            <p class="profile-card-employer">${escapeHtml(employer)}</p>
          </div>
          <p class="card-kicker">CORE TOOLKIT</p>
          <div class="stack-pills">${featuredSkills}</div>
          <div class="profile-card-footer">
            ${icon("pin")}${escapeHtml(location)}
          </div>
        </div>
      </aside>
    </section>

    <section class="section" id="focus"><div class="wrap">
      <div class="section-head"><h2 class="section-label">What I work on</h2><span class="section-index">Core strengths</span></div>
      <div class="focus-grid">${focusCards}</div>
    </div></section>

    <section class="section" id="about"><div class="wrap">
      <div class="section-head"><h2 class="section-label">A little about me</h2><span class="section-index">The short version</span></div>
      <p class="about-copy">${escapeHtml(text(identity, "summary"))}</p>
    </div></section>

    <section class="section" id="skills"><div class="wrap">
      <div class="section-head"><h2 class="section-label">Skills</h2><span class="section-index">Technical toolkit</span></div>
      <div class="skill-groups">${skillGroups}</div>
    </div></section>

    <section class="section" id="experience"><div class="wrap">
      <div class="section-head"><h2 class="section-label">Experience &amp; education</h2><span class="section-index">15+ years in software</span></div>
      <div class="resume-grid">
        <div class="resume-column"><h2>${icon("briefcase")}Experience</h2>${experience}</div>
        <div class="resume-column">
            <div class="resume-group"><h2>${icon("graduation")}Education</h2><ul class="resume-list">${education}</ul></div>
            <div class="resume-group"><h2>${icon("award")}Certifications</h2><ul class="resume-list">${certifications}</ul></div>
            <div class="resume-group"><h2>${icon("globe")}Languages</h2><ul class="resume-list language-list">${languages}</ul></div>
        </div>
      </div>
    </div></section>

    <section class="contact" id="contact"><div class="wrap contact-row">
      <div><p class="section-label">Get in touch</p><h2>Let’s build<br>something <em>reliable.</em></h2></div>
      <div>
        <div class="contact-links">
          <a class="button" href="mailto:${escapeHtml(email)}">${icon("mail")}Email me <span aria-hidden="true">↗</span></a>
          ${linkedin ? `<a class="secondary-link" href="${escapeHtml(linkedin)}" target="_blank" rel="noreferrer">${icon("linkedin")}LinkedIn profile</a>` : ""}
        </div>
      </div>
    </div></section>`;

  document.querySelector("#footer-name").textContent = `© ${new Date().getFullYear()} ${name} · ${text(identity, "role")}`;
  document.querySelector("#footer-email").href = `mailto:${email}`;
  document.querySelector("#footer-linkedin").href = linkedin || "#";
  document.querySelector("#footer-linkedin").hidden = !linkedin;
}

fetch("./profile.xml", { cache: "no-store" })
  .then((response) => {
    if (!response.ok) throw new Error(`Could not load profile.xml (HTTP ${response.status}).`);
    return response.text();
  })
  .then(renderProfile)
  .catch((error) => {
    const message = document.querySelector("#load-error");
    message.hidden = false;
    message.textContent = `${error.message} Start the site with start-site.cmd and open http://127.0.0.1:8080/.`;
  });
