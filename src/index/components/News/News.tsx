"use client";

type NewsItem = {
  outlet: string;
  logo: string;
  img?: string;
  theme: "teal" | "blue" | "amber" | "purple" | "red" | "green" | "pink" | "slate";
  date: string;
  title: string;
  link: string;
};

const NEWS: NewsItem[] = [
  {
    outlet: "The Tribune",
    logo: "/about/newslogo/tribune.webp",
    img: "/about/tribun.webp",
    theme: "teal",
    date: "Apr 2026",
    title: "AI-Era Talent Surge: TechPratham Expands Workday Training",
    link: "https://www.tribuneindia.com/news/business/techpratham-transforming-the-hr-erp-landscape-with-hire-train-deploy-in-the-ai-era/",
  },
  {
    outlet: "PTI",
    logo: "/about/newslogo/pti.webp",
    img: "/about/ptin.webp",
    theme: "blue",
    date: "Apr 2026",
    title: "Surging Demand for Workday Experts Drives TechPratham's Expansion",
    link: "https://www.ptinews.com/press-release/techpratham-transforming-the-hr-erp-landscape-with-hire-train-deploy-in-the-ai-era/3418112",
  },
  {
    outlet: "The Wire",
    logo: "/about/newslogo/wire.webp",
    img: "/about/thewire.webp",
    theme: "amber",
    date: "Mar 2026",
    title: "TechPratham Powers the Future of HR & ERP with Hire-Train-Deploy",
    link: "https://thewire.in/ptiprnews/techpratham-transforming-the-hr-erp-landscape-with-hire-train-deploy-in-the-ai-era",
  },
  {
    outlet: "The Week",
    logo: "/about/newslogo/week.webp",
    img: "/about/theweek.webp",
    theme: "purple",
    date: "Feb 2026",
    title: "Transforming the HR ERP Landscape in the AI Era",
    link: "https://www.theweek.in/wire-updates/business/2026/02/27/techpratham-transforming-the-hr--erp-landscape-with-%E2%80%98hire-train-deploy%E2%80%99-in-the-ai-era.html",
  },
  {
    outlet: "Yahoo News",
    logo: "/about/newslogo/yahoo.webp",
    theme: "teal",
    date: "Apr 2026",
    title: "TechPratham Bridges the Workday Competency Gap",
    link: "https://search.yahoo.com/search?p=TechPratham+Announces+Expanded+Training+Initiatives+in+Bangalore+and+Chennai+to+Meet+Surging+Demand+for+Workday+Specialists+in+the+Ai+Era",
  },
  {
    outlet: "ANI",
    logo: "/about/newslogo/ani.webp",
    theme: "red",
    date: "Apr 2026",
    title: "Specialised ERP Education Expands to Bangalore & Chennai",
    link: "https://www.aninews.in/news/business/techpratham-announces-expanded-training-initiatives-in-bangalore-and-chennai-to-meet-surging-demand-for-workday-specialists-in-the-ai-era20260422124410/",
  },
  {
    outlet: "Google News",
    logo: "/about/newslogo/google.webp",
    theme: "green",
    date: "Apr 2026",
    title: "Hire-Train-Deploy Model Gains Momentum",
    link: "https://news.google.com/search?q=TechPratham+Announces+Expanded+Training+Initiatives+in+Bangalore+and+Chennai+to+Meet+Surging+Demand+for+Workday+Specialists+in+the+Ai+Era&hl=en-IN&gl=IN&ceid=IN:en",
  },
  {
    outlet: "Lokmat",
    logo: "/about/newslogo/lokmat.webp",
    theme: "pink",
    date: "Mar 2026",
    title: "Career Transformation Through Workday Training",
    link: "https://www.lokmattimes.com/business/techpratham-announces-expanded-training-initiatives-in-bangalore-and-chennai-to-meet-surging-demand-for-workday-specialists-in-the-ai-era/",
  },
  {
    outlet: "LatestLY",
    logo: "/about/newslogo/ly.webp",
    theme: "blue",
    date: "Mar 2026",
    title: "TechPratham's Industry-Aligned ERP Curriculum",
    link: "https://www.latestly.com/agency-news/business-news-techpratham-announces-expanded-training-initiatives-in-bangalore-and-chennai-to-meet-surging-demand-for-workday-specialists-in-the-ai-era-7402665.html",
  },
  {
    outlet: "World News Network",
    logo: "/about/newslogo/worldNews.webp",
    theme: "slate",
    date: "Mar 2026",
    title: "Global ERP Talent Gap and the Indian Training Push",
    link: "https://www.worldnewsnetwork.net/news/techpratham-announces-expanded-training-initiatives-in-bangalore-and-chennai-to-meet-surging-demand-for-workday-specialists-in-the-ai-era20260422124405/",
  },
  {
    outlet: "India News Connect",
    logo: "/about/newslogo/indiaN.webp",
    theme: "amber",
    date: "Mar 2026",
    title: "Project-Ready Talent for the Workday Ecosystem",
    link: "https://indianewsconnect.co.in/techpratham-announces-expanded-training-initiatives-in-bangalore-and-chennai-to-meet-surging-demand-for-workday-specialists-in-the-ai-era/",
  },
  {
    outlet: "Wisconsin State Journal",
    logo: "/about/newslogo/wiscosin.webp",
    theme: "purple",
    date: "Feb 2026",
    title: "Indian Training Firm Targets Global Workday Demand",
    link: "https://www.wisconsinjournal.news/news/techpratham-announces-expanded-training-initiatives-in-bangalore-and-chennai-to-meet-surging-demand-for-workday-specialists-in-the-ai-era20260422124405/",
  },
];

function FeaturedIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M7 8h10M7 12h10M7 16h6" />
    </svg>
  );
}

function Clip() {
  return (
    <svg className="nh-clip" viewBox="0 0 24 40" fill="none" aria-hidden>
      <path
        d="M8 30V9a4 4 0 0 1 8 0v22a6 6 0 0 1-12 0V12"
        stroke="#1B1445"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M8 30V9a4 4 0 0 1 8 0v22a6 6 0 0 1-12 0V12"
        stroke="#ffffff"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.5"
      />
    </svg>
  );
}

function Card({ item, variant }: { item: NewsItem; variant: "navy" | "red" }) {
  return (
    <a
      className="nh-hang"
      href={item.link}
      target="_blank"
      rel="nofollow noopener noreferrer"
      style={{ textDecoration: "none" }}
    >
      <Clip />
      <div className={`nh-card t-${variant}`}>
        <div className="nh-card__tag">
          <FeaturedIcon />
          Featured In News
        </div>

        <div className="nh-card__img">
          {item.img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.img} alt={`${item.outlet} article`} width={200} height={112} loading="lazy" />
          ) : (
            <div className="nh-ph">
              <strong>{item.title}</strong>
              <i />
              <i />
              <i />
            </div>
          )}
          <span className="nh-card__date">{item.date}</span>
        </div>

        <div className="nh-card__head">{item.title}</div>
        <div className="nh-card__meta">{item.outlet}</div>

        <div className="nh-card__logo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.logo} alt={item.outlet} />
        </div>
      </div>
    </a>
  );
}

export default function NewsHighlights() {
  const loop = [...NEWS, ...NEWS];

  return (
    <section className="nh-news">
      <div className="nh-news__wrap">
        <div className="nh-news__head">
          <h2 className="nh-news__title">
            News <span>Highlights</span>
          </h2>
          <div className="nh-news__line" />
        </div>

        <div className="nh-rope">
          <div className="nh-track">
            {loop.map((item, i) => (
              <Card key={i} item={item} variant={i % 2 === 0 ? "navy" : "red"} />
            ))}
          </div>
        </div>
      </div>

      <style jsx global>{`
        .nh-news {
          position: relative;
          width: 100%;
          max-width: 100%;
          min-width: 0;
          align-self: stretch;
          overflow: hidden;
          padding: 12px 0;
          background: radial-gradient(
              circle at 15% 10%,
              rgba(255, 42, 59, 0.06),
              transparent 40%
            ),
            radial-gradient(
              circle at 85% 90%,
              rgba(27, 20, 69, 0.06),
              transparent 40%
            ),
            #ffffff;
          font-family: inherit;
        }
        .nh-news__wrap {
          width: 100%;
          max-width: 72rem;
          min-width: 0;
          margin: 0 auto;
          padding: 0 16px;
          overflow: hidden;
        }
        .nh-news__head {
          text-align: center;
          margin-bottom: 0;
          padding: 0;
        }
       
        @keyframes nh-blink {
          50% {
            opacity: 0.2;
          }
        }
        .nh-news__title {
          color: #1b1445;
          font-size: clamp(26px, 3.6vw, 40px);
          font-weight: 800;
          margin: 10px 0 6px;
        }
        .nh-news__title span {
          color: #ff2a3b;
        }
        .nh-news__line {
          width: 200px;
          height: 3px;
          margin: 4px auto 0;
          background: linear-gradient(90deg, transparent, #ff2a3b, transparent);
          border-radius: 3px;
        }

        .nh-rope {
          position: relative;
          padding-top: 14px;
          padding-bottom: 28px;
        }
        .nh-rope::before {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          top: 32px;
          height: 2px;
          z-index: 1;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(27, 20, 69, 0.35) 8%,
            rgba(27, 20, 69, 0.55) 50%,
            rgba(27, 20, 69, 0.35) 92%,
            transparent
          );
          box-shadow: 0 2px 4px rgba(27, 20, 69, 0.15);
        }
        .nh-track {
          display: flex;
          width: max-content;
          animation: nh-scroll 80s linear infinite;
          padding: 0 10px;
        }
        .nh-rope:hover .nh-track {
          animation-play-state: paused;
        }
        @keyframes nh-scroll {
          to {
            transform: translateX(-50%);
          }
        }

        .nh-hang {
          position: relative;
          margin: 0 14px;
          padding-top: 34px;
          transform-origin: 50% 0;
          animation: nh-swing 4s ease-in-out infinite;
        }
        .nh-hang:nth-child(3n + 1) {
          --r: -4deg;
          animation-duration: 4.2s;
        }
        .nh-hang:nth-child(3n + 2) {
          --r: 3deg;
          animation-duration: 3.6s;
          animation-delay: -1s;
        }
        .nh-hang:nth-child(3n) {
          --r: -2deg;
          animation-duration: 4.6s;
          animation-delay: -2s;
        }
        @keyframes nh-swing {
          0%,
          100% {
            transform: rotate(var(--r, -3deg));
          }
          50% {
            transform: rotate(calc(var(--r, -3deg) * -1));
          }
        }
        .nh-hang:hover {
          animation-play-state: paused;
        }

        .nh-card {
          width: 200px;
          border-radius: 12px;
          padding: 10px 10px 12px;
          color: #fff;
          position: relative;
          background: linear-gradient(160deg, #1b1445, #120d30);
          box-shadow: 0 14px 28px rgba(27, 20, 69, 0.25),
            inset 0 1px 0 rgba(255, 255, 255, 0.18);
          transition: transform 0.35s ease, box-shadow 0.35s ease;
          cursor: pointer;
        }
        .nh-hang:hover .nh-card {
          transform: translateY(6px) scale(1.04);
          box-shadow: 0 20px 38px rgba(27, 20, 69, 0.4),
            0 0 0 2px rgba(255, 42, 59, 0.25);
        }

        .nh-card__tag {
          display: flex;
          align-items: center;
          gap: 7px;
          font-style: italic;
          font-size: 14px;
          font-weight: 600;
          margin: 3px 2px 8px;
          white-space: nowrap;
          color: #fff;
        }
        .nh-card__tag svg {
          width: 16px;
          height: 16px;
          flex: none;
        }

        .nh-card__img {
          height: 112px;
          border-radius: 6px;
          overflow: hidden;
          position: relative;
          background: #fff;
          border: 3px solid rgba(255, 255, 255, 0.9);
        }
        .nh-card__img img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: top;
          display: block;
          transition: transform 0.6s;
        }
        .nh-hang:hover .nh-card__img img {
          transform: scale(1.08);
        }
        .nh-card__date {
          position: absolute;
          left: 6px;
          bottom: 6px;
          background: rgba(27, 20, 69, 0.8);
          backdrop-filter: blur(4px);
          font-size: 9px;
          padding: 3px 7px;
          border-radius: 20px;
          font-weight: 500;
          color: #fff;
        }

        .nh-card__head {
          font-weight: 700;
          font-size: 12.5px;
          line-height: 1.3;
          margin: 10px 2px 3px;
          text-align: center;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
          min-height: 32px;
        }
        .nh-card__meta {
          text-align: center;
          font-size: 11px;
          opacity: 0.85;
          margin-bottom: 10px;
        }

        .nh-card__logo {
          background: #fff;
          border-radius: 8px;
          height: 52px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 6px 12px;
          box-shadow: 0 5px 12px rgba(27, 20, 69, 0.2);
        }
        .nh-card__logo img {
          max-width: 100%;
          max-height: 38px;
          object-fit: contain;
        }

        .nh-ph {
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: 9px;
          background: linear-gradient(135deg, #f5f5fa, #e6e4f0);
          color: #1b1445;
        }
        .nh-ph i {
          display: block;
          height: 5px;
          background: rgba(27, 20, 69, 0.2);
          border-radius: 3px;
          margin-top: 5px;
        }
        .nh-ph i:nth-child(2) {
          width: 80%;
        }
        .nh-ph i:nth-child(3) {
          width: 60%;
        }
        .nh-ph strong {
          font-size: 10px;
          line-height: 1.3;
          margin-bottom: 4px;
        }

        .nh-card.t-navy {
          background: linear-gradient(160deg, #1b1445, #120d30);
        }
        .nh-card.t-red {
          background: linear-gradient(160deg, #ff2a3b, #c81020);
        }

        .nh-clip {
          position: absolute;
          top: 12px;
          left: 50%;
          transform: translateX(-50%) rotate(-12deg);
          z-index: 3;
          width: 20px;
          height: 36px;
        }

        @media (max-width: 768px) {
          .nh-news {
            padding: 12px 0;
          }
          .nh-news__wrap {
            padding: 0 12px;
          }
        }
        @media (max-width: 600px) {
          .nh-hang {
            margin: 0 5px;
            padding-top: 24px;
          }
          .nh-card {
            width: 110px;
            border-radius: 10px;
            padding: 7px 7px 8px;
          }
          .nh-card__tag {
            font-size: 7px;
            gap: 3px;
            margin: 2px 1px 5px;
          }
          .nh-card__tag svg {
            width: 10px;
            height: 10px;
          }
          .nh-card__img {
            height: 60px;
            border-width: 2px;
            border-radius: 5px;
          }
          .nh-card__date {
            font-size: 6px;
            padding: 2px 4px;
            left: 4px;
            bottom: 4px;
          }
          .nh-card__head {
            font-size: 8px;
            line-height: 1.2;
            margin: 6px 1px 2px;
            min-height: 19px;
          }
          .nh-card__meta {
            font-size: 7px;
            margin-bottom: 6px;
          }
          .nh-ph strong {
            font-size: 7.5px;
          }
          .nh-card__logo {
            height: 36px;
            border-radius: 6px;
            padding: 4px 8px;
          }
          .nh-card__logo img {
            max-height: 26px;
          }
          .nh-clip {
            width: 15px;
            height: 28px;
            top: 8px;
          }
          .nh-rope::before {
            top: 24px;
          }
          .nh-track {
            animation-duration: 55s;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .nh-track,
          .nh-hang {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}
