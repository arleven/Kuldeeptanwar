"use client";

import { useState } from "react";
import { APPS } from "@/lib/apps";
import AppShowcase from "./AppShowcase";
import { Background, Nav, Preloader } from "./Chrome";
import Cursor from "./Cursor";
import ArtistDemo from "./demos/ArtistDemo";
import JamblDemo from "./demos/JamblDemo";
import MyStoryDemo from "./demos/MyStoryDemo";
import RepostDemo from "./demos/RepostDemo";
import Hero from "./Hero";
import { AppsIntro, Contact, Expertise, Footer, Journey, Marquee, Stack, Stats } from "./Sections";
import SmoothScroll from "./SmoothScroll";
import { About, Awards, Brands, Career, OpenSource } from "./Profile";

const DEMOS = { artist: <ArtistDemo />, repost: <RepostDemo />, jambl: <JamblDemo />, mystory: <MyStoryDemo /> };

export default function Experience() {
  const [ready, setReady] = useState(false);
  return (
    <>
      <SmoothScroll />
      <Background />
      <Cursor />
      <Preloader onDone={() => setReady(true)} />
      <Nav />
      <main>
        <Hero ready={ready} />
        <Marquee />
        <Stats />
        <About />
        <Brands />
        <AppsIntro />
        {APPS.map((a, i) => (
          <AppShowcase key={a.id} app={a} index={i} demo={DEMOS[a.id]} />
        ))}
        <Expertise />
        <Career />
        <OpenSource />
        <Awards />
        <Journey />
        <Stack />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
