<section>
  <article>
    <h4>Leistungen</h4>

    <ul>
      <li>
        <strong>Effiziente</strong> und <strong>effektive</strong> IT-Lösungen
      </li>
      <li><strong>Ganzheitliche</strong>, strategische Perspektive</li>
      <li><strong>Kreativität</strong>, Erfahrung und Stil</li>
      <li>Schnelle, <strong>nachhaltige</strong> Softwareentwicklung</li>
      <li>
        <strong>IT-Security</strong> und <strong>Datenschutz</strong>, DSGVO
      </li>
      <li><strong>UX/UI</strong>, 2D/3D-Grafikprogrammierung</li>
      <li><strong>Interaktive</strong>, audiovisuelle, Anwendungen</li>
      <li><strong>Cloud-native</strong>, Web, Mobile, Desktop, Server</li>
      <li>DevOps, CI/CD, TDD</li>
      <li>
        <strong>Python</strong>, <strong>PHP</strong>,
        <strong>TypeScript</strong>, JavaScript,
        <strong>Rust</strong>, Java, HTML5, CSS, WebGL,
        <strong>SvelteKit</strong>,
        <strong>Angular</strong>,
        <strong>React</strong>
      </li>
      <li>
        Unix/Linux, <strong>Git</strong>, Kubernetes, Docker, Vim
      </li>
      <li>Game Design, Game Development</li>
      <li>
        <strong>Godot</strong>, <strong>Blender</strong>,
        <strong>Affinity</strong>,
        <strong>Logic Pro</strong>
      </li>
    </ul>
  </article>
</section>

<style>
  section {
    background-image: url("../images/circuits.jpg");
    background-position: center;
    background-size: cover;
    background-color: var(--kashmirgrey-950);
    color: white;
  }

  article {
    margin: 0 auto;
    padding: 3.5rem 1.5rem;
    width: var(--container-width);
    max-width: 1024px;
    text-shadow: 0px 0px 0.2em black;

    @media (min-width: 640px) {
      font-size: 1.25rem;
      line-height: 1.75rem;
    }
  }

  h4 {
    margin: 0 0 2rem;
    font-weight: 900;
    font-size: 1.875rem /* 30px */;
    line-height: 2.25rem /* 36px */;

    @media (min-width: 768px) {
      font-size: 2.25rem;
      line-height: 2.5rem;
    }

    + * {
      margin-top: 0;
    }
  }

  ul {
    margin: 0;
    padding: 0;

    @media (min-width: 1024px) {
      columns: 2;
    }

    > li {
      position: relative;
      break-inside: avoid-column;
      padding-left: 1.25rem;
      list-style: none;

      &::before {
        display: block;
        position: absolute;
        top: 0.625rem;
        left: 0;
        opacity: 0.25;
        border-radius: 50%;
        background-color: white;
        width: 0.5rem;
        height: 0.5rem;
        content: "";
      }
    }
  }
</style>
