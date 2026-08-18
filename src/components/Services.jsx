import React, { useRef, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import {
  Droplet,
  Wind,
  Sparkles,
  Sun,
  Shield,
  Star,
  Home,
  Clock,
  ShieldCheck,
  Leaf,
  MapPin,
  ArrowRight,
  CheckCircle,
  Car,
  CalendarCheck,
  Smartphone,
  Users,
  BadgeCheck,
  Headset,
  Camera,
  RotateCcw,
} from "lucide-react";

/* ============================================================ */
/*  Design tokens                                                */
/*  bg: #F4F7FB  ink: #0B1220  navy: #071023                     */
/*  primary: #2563EB  aqua signature accent: #22D3EE             */
/* ============================================================ */

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] },
  }),
};

/* ============================================================ */
/*  Data                                                          */
/* ============================================================ */

const trackerStages = ["Booking confirmed", "Partner en route", "Washing in progress", "Sparkling clean"];

const journeySteps = [
  { icon: <Smartphone size={20} />, title: "Book in 2 minutes", description: "Address, service, time slot. No app download." },
  { icon: <Car size={20} />, title: "Partner arrives", description: "A verified pro shows up with everything needed." },
  { icon: <Droplet size={20} />, title: "Wash happens", description: "Right where it's parked — home, office, anywhere." },
  { icon: <BadgeCheck size={20} />, title: "You approve", description: "Before/after photos sent. Pay only when happy." },
];

const services = [
  {
    id: "exterior",
    name: "Exterior Wash",
    icon: <Droplet size={20} />,
    price: 29,
    duration: "30 min",
    tag: "Most booked",
    image: "https://images.unsplash.com/photo-1754296577179-0e14f78a1262?q=80&w=1000&auto=format&fit=crop",
    description: "Two-bucket hand wash, wheels degreased separately, microfibre dry — no water spots.",
    process: [
      "Pre-rinse lifts loose dirt before contact",
      "Two-bucket hand wash, pH-neutral shampoo",
      "Wheels & arches cleaned separately",
      "Microfibre hand-dry, streak-free finish",
    ],
    idealFor: "Weekly upkeep or before a drive",
  },
  {
    id: "interior",
    name: "Interior Clean",
    icon: <Wind size={20} />,
    price: 39,
    duration: "45 min",
    image: "/images/int.jpg",
    description: "Full vacuum, dash wipe-down, streak-free glass — a fresh cabin, not just a clean shell.",
    process: [
      "Vacuum of seats, carpets, mats & boot",
      "Dashboard, console & door cards wiped",
      "Vents & crevices detailed with brushes",
      "Interior glass cleaned streak-free",
    ],
    idealFor: "Families, pet owners, lease returns",
  },
  {
    id: "premium",
    name: "Premium Polish",
    icon: <Sparkles size={20} />,
    price: 59,
    duration: "60 min",
    tag: "Popular",
    image: "https://images.unsplash.com/photo-1616422285623-13ff0162193c?q=80&w=1000&auto=format&fit=crop",
    description: "Wash, wax and seal — a deeper gloss that sheds rain and dust for weeks, not hours.",
    process: [
      "Full exterior wash & clay-bar decontamination",
      "Hand-applied carnauba wax, buffed to a gloss",
      "Paint sealant layer for lasting protection",
      "Trim & tyres dressed for a finished look",
    ],
    idealFor: "Special occasions, resale prep",
  },
  {
    id: "headlight",
    name: "Headlight Restore",
    icon: <Sun size={20} />,
    price: 25,
    duration: "20 min",
    image: "/images/head.jpg",
    description: "Cloudy, yellowed lenses restored to clarity — better looks and better night visibility.",
    process: [
      "Masking & multi-stage wet sanding",
      "Machine polish removes haze & yellowing",
      "UV-protective sealant applied",
      "Final clarity & beam-pattern check",
    ],
    idealFor: "Cars 3+ years old with hazy lenses",
  },
  {
    id: "engine",
    name: "Engine Bay Clean",
    icon: <Shield size={20} />,
    price: 35,
    duration: "25 min",
    image: "/images/eng.jpg",
    description: "Safe, electronics-friendly degreasing that makes leaks easy to spot early.",
    process: [
      "Electricals & intakes covered for safety",
      "Safe degreaser hand-applied, agitated",
      "Low-pressure rinse — no soaked connectors",
      "Plastics dressed for a factory-fresh look",
    ],
    idealFor: "Pre-service checks, resale prep",
  },
  {
    id: "ceramic",
    name: "Ceramic Coating",
    icon: <Star size={20} />,
    price: 149,
    duration: "120 min",
    tag: "Premium",
    image: "https://images.unsplash.com/photo-1600661653561-629509216228?q=80&w=1000&auto=format&fit=crop",
    description: "A hydrophobic nano-ceramic layer — months of gloss, easier washes, UV-fade resistance.",
    process: [
      "Full decontamination wash & clay-bar treatment",
      "Paint correction on visible swirls",
      "Nano-ceramic coating applied panel by panel",
      "Cured finish inspected under raking light",
    ],
    idealFor: "New or recently detailed cars",
  },
];

const trustCards = [
  { icon: <ShieldCheck size={20} />, title: "ID-verified partners", description: "Background-checked and trained before their first job." },
  { icon: <Headset size={20} />, title: "Real customer care", description: "A support line you can reach before, during and after your wash." },
  { icon: <Camera size={20} />, title: "Photo-verified finish", description: "Before/after photos sent to you the moment the job's done." },
  { icon: <RotateCcw size={20} />, title: "Free rescheduling", description: "Plans change — move your slot with no fees, any time before arrival." },
];

const benefits = [
  { icon: <Home size={20} />, title: "Doorstep convenience", description: "No driving, no queue. We work around your schedule." },
  { icon: <Clock size={20} />, title: "Flexible timing", description: "Same-day or weeks ahead — 7 days a week." },
  { icon: <Leaf size={20} />, title: "Eco-conscious", description: "Low water-usage, biodegradable products." },
  { icon: <MapPin size={20} />, title: "Wherever you are", description: "Home, office or apartment parking — we come." },
];

/* ============================================================ */
/*  Top scroll progress bar — signature motion device            */
/* ============================================================ */

const ScrollProgressBar = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: "3px",
        transformOrigin: "0% 50%",
        scaleX,
        background: "linear-gradient(90deg, #22D3EE 0%, #2563EB 100%)",
        zIndex: 200,
      }}
    />
  );
};

/* ============================================================ */
/*  Live wash-tracker mockup card (hero signature)                */
/* ============================================================ */

const LiveTrackerCard = () => {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setStage((s) => (s + 1) % trackerStages.length), 2200);
    return () => clearInterval(id);
  }, []);

  const progressPct = ((stage + 1) / trackerStages.length) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotateY: -8 }}
      animate={{ opacity: 1, y: 0, rotateY: 0 }}
      transition={{ duration: 0.9, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
      style={trackerStyles.card}
    >
      <div style={trackerStyles.headerRow}>
        <div style={trackerStyles.dotRow}>
          <span style={{ ...trackerStyles.dot, backgroundColor: "#EF4444" }} />
          <span style={{ ...trackerStyles.dot, backgroundColor: "#F59E0B" }} />
          <span style={{ ...trackerStyles.dot, backgroundColor: "#22C55E" }} />
        </div>
        <span style={trackerStyles.liveTag}>● LIVE TRACKING</span>
      </div>

      <div style={trackerStyles.carRow}>
        <div style={trackerStyles.carIconWrap}>
          <Car size={26} color="#2563EB" />
        </div>
        <div>
          <div style={trackerStyles.plateText}>TN 09 AB 4521</div>
          <div style={trackerStyles.plateSub}>Hyundai Creta · Exterior Wash</div>
        </div>
      </div>

      <div style={trackerStyles.trackOuter}>
        <motion.div
          style={trackerStyles.trackFill}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>

      <div style={trackerStyles.stagesRow}>
        {trackerStages.map((s, i) => (
          <div key={s} style={trackerStyles.stageItem}>
            <motion.div
              style={{
                ...trackerStyles.stageDot,
                backgroundColor: i <= stage ? "#2563EB" : "#E2E8F0",
              }}
              animate={{ scale: i === stage ? 1.3 : 1 }}
              transition={{ duration: 0.3 }}
            />
            <span
              style={{
                ...trackerStyles.stageLabel,
                color: i === stage ? "#0B1220" : "#94A3B8",
                fontWeight: i === stage ? 700 : 500,
              }}
            >
              {s}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
};

const trackerStyles = {
  card: {
    backgroundColor: "#ffffff",
    borderRadius: "22px",
    padding: "22px 22px 24px",
    boxShadow: "0 30px 70px rgba(7,16,35,0.35)",
    width: "100%",
    maxWidth: "380px",
    transformStyle: "preserve-3d",
  },
  headerRow: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" },
  dotRow: { display: "flex", gap: "6px" },
  dot: { width: "8px", height: "8px", borderRadius: "50%", display: "inline-block" },
  liveTag: { fontSize: "10.5px", fontWeight: 700, color: "#22C55E", letterSpacing: "0.03em" },
  carRow: { display: "flex", alignItems: "center", gap: "12px", marginBottom: "18px" },
  carIconWrap: {
    width: "46px",
    height: "46px",
    borderRadius: "13px",
    backgroundColor: "#EFF4FF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  plateText: { fontSize: "14px", fontWeight: 800, color: "#0B1220" },
  plateSub: { fontSize: "11.5px", color: "#94A3B8", fontWeight: 500 },
  trackOuter: { height: "6px", borderRadius: "6px", backgroundColor: "#EEF2F8", overflow: "hidden", marginBottom: "16px" },
  trackFill: { height: "100%", borderRadius: "6px", background: "linear-gradient(90deg, #22D3EE, #2563EB)" },
  stagesRow: { display: "flex", flexDirection: "column", gap: "10px" },
  stageItem: { display: "flex", alignItems: "center", gap: "10px" },
  stageDot: { width: "9px", height: "9px", borderRadius: "50%", flexShrink: 0 },
  stageLabel: { fontSize: "12.5px" },
};

/* ============================================================ */
/*  Marquee strip                                                 */
/* ============================================================ */

const marqueeItems = [
  "Trained & insured partners",
  "Eco-conscious products",
  "7 days a week",
  "Photo-verified finish",
  "No hidden fees",
  "Free rescheduling",
];

const Marquee = () => (
  <div style={marqueeStyles.outer}>
    <div style={marqueeStyles.track} className="gwmc-marquee-track">
      {[...marqueeItems, ...marqueeItems].map((item, i) => (
        <span key={i} style={marqueeStyles.item}>
          <Droplet size={13} color="#2563EB" />
          {item}
        </span>
      ))}
    </div>
  </div>
);

const marqueeStyles = {
  outer: {
    backgroundColor: "#0B1220",
    borderTop: "1px solid rgba(255,255,255,0.06)",
    borderBottom: "1px solid rgba(255,255,255,0.06)",
    overflow: "hidden",
    padding: "16px 0",
  },
  track: { display: "flex", gap: "40px", width: "max-content" },
  item: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    fontSize: "13px",
    fontWeight: 700,
    color: "#CBD5E1",
    whiteSpace: "nowrap",
  },
};

/* ============================================================ */
/*  Conveyor journey — vertical scroll drives horizontal motion   */
/* ============================================================ */

const ConveyorJourney = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 25%"] });
  const fillWidth = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);
  const carLeft = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <div ref={ref} style={conveyorStyles.wrap}>
      <div style={conveyorStyles.trackOuter}>
        <div style={conveyorStyles.trackBase} />
        <motion.div style={{ ...conveyorStyles.trackFill, width: fillWidth }} />
        <motion.div style={{ ...conveyorStyles.carMarker, left: carLeft }}>
          <Car size={16} color="#ffffff" />
        </motion.div>
      </div>

      <div style={conveyorStyles.stopsRow}>
        {journeySteps.map((step, i) => (
          <motion.div
            key={step.title}
            style={conveyorStyles.stop}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.6, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <div style={conveyorStyles.stopNode}>{step.icon}</div>
            <div style={conveyorStyles.stopTitle}>{step.title}</div>
            <div style={conveyorStyles.stopDescription}>{step.description}</div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

const conveyorStyles = {
  wrap: { position: "relative", padding: "10px 0 0" },
  trackOuter: {
    position: "relative",
    height: "6px",
    backgroundColor: "transparent",
    marginBottom: "6px",
  },
  trackBase: { position: "absolute", inset: 0, backgroundColor: "#E2E8F0", borderRadius: "6px" },
  trackFill: {
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    background: "linear-gradient(90deg, #22D3EE, #2563EB)",
    borderRadius: "6px",
  },
  carMarker: {
    position: "absolute",
    top: "-13px",
    width: "32px",
    height: "32px",
    borderRadius: "50%",
    backgroundColor: "#0B1220",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 6px 16px rgba(11,18,32,0.35)",
    transform: "translateX(-50%)",
  },
  stopsRow: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "20px",
    marginTop: "34px",
  },
  stop: { textAlign: "left" },
  stopNode: {
    width: "42px",
    height: "42px",
    borderRadius: "12px",
    backgroundColor: "#EFF4FF",
    color: "#2563EB",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "12px",
  },
  stopTitle: { fontSize: "14.5px", fontWeight: 800, color: "#0B1220", marginBottom: "4px" },
  stopDescription: { fontSize: "12.5px", color: "#667085", lineHeight: 1.55 },
};

/* ============================================================ */
/*  3D flip service card                                          */
/* ============================================================ */

const ServiceFlipCard = ({ service, index }) => {
  const [flipped, setFlipped] = useState(false);

  return (
    <motion.div
      className="gwmc-flip-outer"
      style={flipStyles.outer}
      initial={{ opacity: 0, y: 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, delay: (index % 3) * 0.08, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => setFlipped((f) => !f)}
    >
      <motion.div
        style={flipStyles.inner}
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Front */}
        <div style={{ ...flipStyles.face, ...flipStyles.front }}>
          <div style={flipStyles.imageWrap}>
            <img src={service.image} alt={service.name} style={flipStyles.image} loading="lazy" />
            {service.tag && <span style={flipStyles.tag}>{service.tag}</span>}
            <div style={flipStyles.imageFade} />
          </div>
          <div style={flipStyles.frontBody}>
            <div style={flipStyles.iconBadge}>{service.icon}</div>
            <div style={flipStyles.name}>{service.name}</div>
            <div style={flipStyles.desc}>{service.description}</div>
            <div style={flipStyles.frontFooter}>
              <div>
                <div style={flipStyles.priceFrom}>From</div>
                <div style={flipStyles.price}>₹{service.price}</div>
              </div>
              <span style={flipStyles.flipHint}>
                Tap for details <ArrowRight size={12} />
              </span>
            </div>
          </div>
        </div>

        {/* Back */}
        <div style={{ ...flipStyles.face, ...flipStyles.back }}>
          <div style={flipStyles.backHeader}>
            <div style={flipStyles.iconBadge}>{service.icon}</div>
            <div>
              <div style={flipStyles.name}>{service.name}</div>
              <div style={flipStyles.duration}>
                <Clock size={12} /> {service.duration}
              </div>
            </div>
          </div>

          <div style={flipStyles.processLabel}>What's included</div>
          <div style={flipStyles.processList}>
            {service.process.map((p) => (
              <div key={p} style={flipStyles.processItem}>
                <CheckCircle size={13} color="#22D3EE" />
                <span>{p}</span>
              </div>
            ))}
          </div>

          <div style={flipStyles.idealFor}>
            <Star size={12} color="#22D3EE" />
            <span>{service.idealFor}</span>
          </div>

          <div style={flipStyles.backFooter}>
            <div style={flipStyles.price}>₹{service.price}</div>
            <Link to="/" style={flipStyles.bookBtn} onClick={(e) => e.stopPropagation()}>
              Book <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const flipStyles = {
  outer: { perspective: "1400px", height: "420px", cursor: "pointer" },
  inner: { position: "relative", width: "100%", height: "100%", transformStyle: "preserve-3d" },
  face: {
    position: "absolute",
    inset: 0,
    backfaceVisibility: "hidden",
    borderRadius: "20px",
    overflow: "hidden",
    boxShadow: "0 10px 28px rgba(16,24,40,0.08)",
    border: "1px solid #EEF1F5",
    display: "flex",
    flexDirection: "column",
  },
  front: { backgroundColor: "#ffffff" },
  back: { backgroundColor: "#0B1220", transform: "rotateY(180deg)", padding: "22px", color: "#fff" },
  imageWrap: { position: "relative", height: "150px", flexShrink: 0 },
  image: { width: "100%", height: "100%", objectFit: "cover", display: "block" },
  imageFade: {
    position: "absolute",
    inset: 0,
    background: "linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(255,255,255,0.9) 100%)",
  },
  tag: {
    position: "absolute",
    top: "12px",
    left: "12px",
    fontSize: "10px",
    fontWeight: 700,
    color: "#2563EB",
    backgroundColor: "rgba(255,255,255,0.92)",
    padding: "4px 10px",
    borderRadius: "50px",
  },
  frontBody: { padding: "14px 18px 18px", flex: 1, display: "flex", flexDirection: "column" },
  iconBadge: {
    width: "38px",
    height: "38px",
    borderRadius: "11px",
    backgroundColor: "#EFF4FF",
    color: "#2563EB",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "10px",
  },
  name: { fontSize: "16.5px", fontWeight: 800, color: "#0B1220", marginBottom: "6px" },
  desc: { fontSize: "12.5px", color: "#667085", lineHeight: 1.55, flex: 1 },
  frontFooter: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: "14px",
    paddingTop: "12px",
    borderTop: "1px solid #F1F4F8",
  },
  priceFrom: { fontSize: "10px", color: "#98A2B3", fontWeight: 600 },
  price: { fontSize: "18px", fontWeight: 800, color: "#2563EB" },
  flipHint: { fontSize: "11px", fontWeight: 700, color: "#2563EB", display: "flex", alignItems: "center", gap: "4px" },
  backHeader: { display: "flex", alignItems: "center", gap: "10px", marginBottom: "16px" },
  duration: { fontSize: "11px", color: "#94A3B8", display: "flex", alignItems: "center", gap: "4px", marginTop: "3px" },
  processLabel: { fontSize: "10.5px", fontWeight: 700, color: "#64748B", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: "10px" },
  processList: { display: "flex", flexDirection: "column", gap: "8px", marginBottom: "14px" },
  processItem: { display: "flex", alignItems: "flex-start", gap: "8px", fontSize: "12px", color: "#E2E8F0", lineHeight: 1.5 },
  idealFor: {
    display: "flex",
    alignItems: "flex-start",
    gap: "7px",
    fontSize: "11.5px",
    color: "#94A3B8",
    backgroundColor: "rgba(255,255,255,0.05)",
    borderRadius: "10px",
    padding: "9px 10px",
    marginBottom: "16px",
  },
  backFooter: { display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto" },
  bookBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    backgroundColor: "#2563EB",
    color: "#fff",
    fontSize: "12.5px",
    fontWeight: 700,
    padding: "9px 16px",
    borderRadius: "10px",
    textDecoration: "none",
  },
};

/* ============================================================ */
/*  Main page                                                      */
/* ============================================================ */

const Services = () => {
  const styles = {
    page: { backgroundColor: "#F4F7FB", fontFamily: "'DM Sans', sans-serif", textAlign: "left", },
    hero: {
      position: "relative",
      overflow: "hidden",
      background: "radial-gradient(1200px 600px at 15% -10%, #13294F 0%, #071023 55%), #071023",
      paddingTop: "140px",
      paddingBottom: "0px",
      textAlign: "left",
    },
    heroInner: {
      maxWidth: "1240px",
      margin: "0 auto",
      padding: "0 24px 96px",
      position: "relative",
      zIndex: 2,
      display: "grid",
      gridTemplateColumns: "1.1fr 0.9fr",
      gap: "56px",
      alignItems: "center",
    },
    heroBadge: {
      display: "inline-flex",
      alignItems: "center",
      gap: "8px",
      padding: "7px 16px",
      borderRadius: "50px",
      backgroundColor: "rgba(34,211,238,0.1)",
      border: "1px solid rgba(34,211,238,0.25)",
      color: "#67E8F9",
      fontSize: "12px",
      fontWeight: "700",
      marginBottom: "24px",
    },
    heroTitle: {
      fontSize: "50px",
      fontWeight: "900",
      color: "#ffffff",
      lineHeight: 1.08,
      letterSpacing: "-0.025em",
      margin: 0,
    },
    heroHighlight: { color: "#22D3EE" },
    heroSubtitle: { fontSize: "16px", color: "#94A3B8", marginTop: "20px", maxWidth: "480px", lineHeight: 1.65 },
    heroActions: { display: "flex", gap: "14px", marginTop: "32px", flexWrap: "wrap" },
    heroPrimaryBtn: {
      display: "inline-flex",
      alignItems: "center",
      gap: "8px",
      padding: "15px 28px",
      backgroundColor: "#2563EB",
      color: "#ffffff",
      borderRadius: "12px",
      fontSize: "14.5px",
      fontWeight: "700",
      textDecoration: "none",
      boxShadow: "0 12px 28px rgba(37,99,235,0.35)",
    },
    heroSecondaryBtn: {
      display: "inline-flex",
      alignItems: "center",
      gap: "8px",
      padding: "15px 28px",
      backgroundColor: "transparent",
      color: "#ffffff",
      border: "1.5px solid rgba(255,255,255,0.2)",
      borderRadius: "12px",
      fontSize: "14.5px",
      fontWeight: "700",
      textDecoration: "none",
    },
    heroStatsRow: { display: "flex", gap: "36px", marginTop: "52px", flexWrap: "wrap" },
    heroStat: { display: "flex", flexDirection: "column", gap: "2px" },
    heroStatValue: { fontSize: "24px", fontWeight: "800", color: "#ffffff" },
    heroStatLabel: { fontSize: "12px", color: "#64748B", fontWeight: "600" },
    section: { maxWidth: "1200px", margin: "0 auto", padding: "88px 24px" },
    sectionHeader: { maxWidth: "920px", marginBottom: "48px" },
    sectionEyebrow: {
      display: "inline-flex",
      alignItems: "center",
      gap: "6px",
      fontSize: "12px",
      fontWeight: "700",
      color: "#2563EB",
      backgroundColor: "#EFF4FF",
      padding: "5px 14px",
      borderRadius: "50px",
      marginBottom: "16px",
    },
    sectionTitle: { fontSize: "36px", fontWeight: "800", color: "#0B1220", letterSpacing: "-0.02em", margin: 0 },
    sectionSubtitle: { fontSize: "14.5px", color: "#667085", marginTop: "12px", lineHeight: 1.65 },
    servicesGrid: { display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "22px" },
    trustSection: { backgroundColor: "#0B1220", padding: "88px 0" },
    trustInner: { maxWidth: "1200px", margin: "0 auto", padding: "0 24px" },
    trustScroller: { display: "flex", gap: "18px", overflowX: "auto", paddingBottom: "8px", scrollSnapType: "x mandatory" },
    trustCard: {
      flex: "0 0 260px",
      backgroundColor: "rgba(255,255,255,0.04)",
      border: "1px solid rgba(255,255,255,0.09)",
      borderRadius: "18px",
      padding: "24px",
      scrollSnapAlign: "start",
    },
    trustIconBadge: {
      width: "42px",
      height: "42px",
      borderRadius: "12px",
      backgroundColor: "rgba(34,211,238,0.14)",
      color: "#22D3EE",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: "16px",
    },
    trustTitle: { fontSize: "15px", fontWeight: "800", color: "#ffffff", marginBottom: "6px" },
    trustDescription: { fontSize: "12.5px", color: "#94A3B8", lineHeight: 1.6 },
    benefitsGrid: { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "18px" },
    benefitCard: { backgroundColor: "#ffffff", border: "1px solid #EEF1F5", borderRadius: "16px", padding: "22px" },
    benefitIconBadge: {
      width: "40px",
      height: "40px",
      borderRadius: "11px",
      backgroundColor: "#EFF4FF",
      color: "#2563EB",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: "14px",
    },
    benefitTitle: { fontSize: "14px", fontWeight: "800", color: "#0B1220", marginBottom: "6px" },
    benefitDescription: { fontSize: "12px", color: "#667085", lineHeight: 1.55 },
    ctaSection: { maxWidth: "1200px", margin: "0 auto", padding: "0 24px 96px" },
    ctaCard: {
      background: "linear-gradient(120deg, #071023 0%, #13294F 55%, #2563EB 130%)",
      borderRadius: "28px",
      padding: "64px 40px",
      textAlign: "center",
      position: "relative",
      overflow: "hidden",
    },
    ctaTitle: { fontSize: "32px", fontWeight: "900", color: "#ffffff", letterSpacing: "-0.02em", margin: 0 },
    ctaSubtitle: { fontSize: "14.5px", color: "#94A3B8", marginTop: "12px", maxWidth: "480px", marginLeft: "auto", marginRight: "auto", lineHeight: 1.65 },
    ctaButton: {
      display: "inline-flex",
      alignItems: "center",
      gap: "8px",
      marginTop: "28px",
      padding: "15px 32px",
      backgroundColor: "#22D3EE",
      color: "#071023",
      borderRadius: "12px",
      fontSize: "14.5px",
      fontWeight: "800",
      textDecoration: "none",
      boxShadow: "0 12px 28px rgba(34,211,238,0.3)",
    },
  };

  return (
    <div style={styles.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif; }
        @media (prefers-reduced-motion: reduce) {
          * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
        }
        html { scroll-behavior: smooth; }
        .gwmc-marquee-track { animation: gwmc-scroll 22s linear infinite; }
        @keyframes gwmc-scroll { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .gwmc-primary-btn:hover { transform: translateY(-2px); }
        .gwmc-trust-card:hover { border-color: rgba(34,211,238,0.35) !important; }
        .gwmc-benefit-card:hover { box-shadow: 0 14px 30px rgba(16,24,40,0.08); border-color: #D6E4FF !important; }
        .gwmc-trust-scroller::-webkit-scrollbar { display: none; }
        @media (max-width: 980px) {
          .gwmc-hero-inner { grid-template-columns: 1fr !important; }
          .gwmc-hero-title { font-size: 38px !important; }
          .gwmc-services-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .gwmc-benefits-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .gwmc-conveyor-stops { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 640px) {
          .gwmc-services-grid { grid-template-columns: 1fr !important; }
          .gwmc-benefits-grid { grid-template-columns: 1fr !important; }
          .gwmc-conveyor-stops { grid-template-columns: 1fr !important; }
        }
      `}</style>

      <ScrollProgressBar />

      {/* Hero */}
      <section style={styles.hero}>
        <div className="gwmc-hero-inner" style={styles.heroInner}>
          <div>
            <motion.div initial="hidden" animate="visible" variants={fadeUp}>
              <span style={styles.heroBadge}>
                <Droplet size={13} />
                Doorstep car wash across United Kingdom
              </span>
            </motion.div>

            <motion.h1
              className="gwmc-hero-title"
              style={styles.heroTitle}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              custom={1}
            >
              Your car, cleaned <span style={styles.heroHighlight}>while you get on with your day</span>
            </motion.h1>

            <motion.p style={styles.heroSubtitle} initial="hidden" animate="visible" variants={fadeUp} custom={2}>
              Trained, insured partners arrive at your door and get to work — track every step live,
              right from booking to a spotless finish.
            </motion.p>

            <motion.div style={styles.heroActions} initial="hidden" animate="visible" variants={fadeUp} custom={3}>
              <Link to="/" className="gwmc-primary-btn" style={styles.heroPrimaryBtn}>
                <CalendarCheck size={17} />
                Book your wash
              </Link>
              <a href="#services" style={styles.heroSecondaryBtn}>
                See services
                <ArrowRight size={16} />
              </a>
            </motion.div>

            <motion.div style={styles.heroStatsRow} initial="hidden" animate="visible" variants={fadeUp} custom={4}>
              <div style={styles.heroStat}>
                <span style={styles.heroStatValue}>15k+</span>
                <span style={styles.heroStatLabel}>Cars washed</span>
              </div>
              <div style={styles.heroStat}>
                <span style={styles.heroStatValue}>4.9★</span>
                <span style={styles.heroStatLabel}>Average rating</span>
              </div>
              <div style={styles.heroStat}>
                <span style={styles.heroStatValue}>30 min</span>
                <span style={styles.heroStatLabel}>Avg. arrival window</span>
              </div>
            </motion.div>
          </div>

          <LiveTrackerCard />
        </div>

        <Marquee />
      </section>

      {/* Journey / conveyor */}
      <section style={styles.section}>
        <motion.div
          style={styles.sectionHeader}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={fadeUp}
        >
          <span style={styles.sectionEyebrow}>The journey</span>
          <h2 style={styles.sectionTitle}>From booking to spotless, tracked the whole way</h2>
          <p style={styles.sectionSubtitle}>
            Scroll down and watch the wash move along — this is exactly how your booking travels from
            confirmation to a finished car.
          </p>
        </motion.div>

        <div className="gwmc-conveyor-stops">
          <ConveyorJourney />
        </div>
      </section>

      {/* Services */}
      <section id="services" style={{ ...styles.section, paddingTop: 0 }}>
        <motion.div
          style={styles.sectionHeader}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={fadeUp}
        >
          <span style={styles.sectionEyebrow}>Our services</span>
          <h2 style={styles.sectionTitle}>Pick the clean your car needs</h2>
          <p style={styles.sectionSubtitle}>
            Tap any card to flip it over and see exactly what's included — no surprises when the partner arrives.
          </p>
        </motion.div>

        <div className="gwmc-services-grid" style={styles.servicesGrid}>
          {services.map((service, index) => (
            <ServiceFlipCard key={service.id} service={service} index={index} />
          ))}
        </div>
      </section>

      {/* Partner / customer trust — horizontal scroll carousel */}
      <section style={styles.trustSection}>
        <div style={styles.trustInner}>
          <motion.div
            style={styles.sectionHeader}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.4 }}
            variants={fadeUp}
          >
            <span style={{ ...styles.sectionEyebrow, backgroundColor: "rgba(34,211,238,0.12)", color: "#22D3EE" }}>
              Trust & support
            </span>
            <h2 style={{ ...styles.sectionTitle, color: "#ffffff" }}>Every partner meets the same standard</h2>
            <p style={{ ...styles.sectionSubtitle, color: "#94A3B8" }}>
              From who shows up at your door to who picks up the phone if something's off.
            </p>
          </motion.div>

          <div className="gwmc-trust-scroller" style={styles.trustScroller}>
            {trustCards.map((card, i) => (
              <motion.div
                key={card.title}
                className="gwmc-trust-card"
                style={styles.trustCard}
                initial={{ opacity: 0, y: 24, rotateX: -12 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
              >
                <div style={styles.trustIconBadge}>{card.icon}</div>
                <div style={styles.trustTitle}>{card.title}</div>
                <div style={styles.trustDescription}>{card.description}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section style={styles.section}>
        <motion.div
          style={styles.sectionHeader}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={fadeUp}
        >
          <span style={styles.sectionEyebrow}>Why doorstep</span>
          <h2 style={styles.sectionTitle}>Built around your time, not ours</h2>
        </motion.div>

        <div className="gwmc-benefits-grid" style={styles.benefitsGrid}>
          {benefits.map((benefit, index) => (
            <motion.div
              key={benefit.title}
              className="gwmc-benefit-card"
              style={styles.benefitCard}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.4 }}
              variants={fadeUp}
              custom={index}
              whileHover={{ y: -4 }}
            >
              <div style={styles.benefitIconBadge}>{benefit.icon}</div>
              <div style={styles.benefitTitle}>{benefit.title}</div>
              <div style={styles.benefitDescription}>{benefit.description}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={styles.ctaSection}>
        <motion.div
          style={styles.ctaCard}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={fadeUp}
        >
          <h2 style={styles.ctaTitle}>Ready for a spotless car, today?</h2>
          <p style={styles.ctaSubtitle}>
            Enter your address, pick a service, and track your partner from booking to finish — no account required.
          </p>
          <Link to="/" style={styles.ctaButton}>
            <CalendarCheck size={17} />
            Book your wash now
          </Link>
        </motion.div>
      </section>
    </div>
  );
};

export default Services;