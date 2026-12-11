import { ExternalLink, Users } from "lucide-react";
import {
  HimFirstMediaPageLayout, HimFirstHero, HimFirstContentSection, HimFirstAnimated,
  HimFirstParagraph, HimFirstHeading, HimFirstCTAButton, HimFirstBadge,
} from "../components";
import { useLanguage } from "@/components/languages/languageProvider";

export default function WhoWeAre() {
  const { tt } = useLanguage();
  return (
    <HimFirstMediaPageLayout>
      <HimFirstHero
        badge={<HimFirstBadge icon={<Users className="w-3.5 h-3.5 text-brand-accent" />} label={tt("About Us")} />}
        titleText={tt("Who We Are")}
        titleHighlight=""
        subtitle={tt("We’re followers of Jesus who want to help people slow down, read Scripture in context, and grow in their understanding of God’s Word.")}
      />

      <HimFirstContentSection>
        <div className="space-y-12">
          <HimFirstAnimated>
            <HimFirstHeading>{tt("Why We Built Exegesis Project")}</HimFirstHeading>
            <HimFirstParagraph className="mb-4">{tt("Some passages invite us to pause and ask what the words meant to the people who first heard them. Exegesis Project gives you a place to explore those questions, follow a Bible reading plan, and reflect on what you’re learning.")}</HimFirstParagraph>
            <HimFirstParagraph>{tt("Our prayer is that the time you spend in Scripture helps you know God more deeply and follow Jesus in everyday life.")}</HimFirstParagraph>
          </HimFirstAnimated>

          <HimFirstAnimated>
            <HimFirstHeading>{tt("What Guides Our Work")}</HimFirstHeading>
            <div className="grid gap-6 md:grid-cols-3">
              <div>
                <HimFirstHeading level={3}>{tt("Read Scripture in Context")}</HimFirstHeading>
                <HimFirstParagraph>{tt("We pay attention to the history, language, and setting of a passage to better understand what it says.")}</HimFirstParagraph>
              </div>
              <div>
                <HimFirstHeading level={3}>{tt("Come with Humility and Prayer")}</HimFirstHeading>
                <HimFirstParagraph>{tt("We come to God’s Word ready to listen, learn, and let it shape how we live.")}</HimFirstParagraph>
              </div>
              <div>
                <HimFirstHeading level={3}>{tt("Use Technology to Support Study")}</HimFirstHeading>
                <HimFirstParagraph>{tt("We build tools that make it easier to explore a passage and return to your study day by day.")}</HimFirstParagraph>
              </div>
            </div>
          </HimFirstAnimated>

          <HimFirstAnimated>
            <HimFirstHeading>{tt("Meet Our Team")}</HimFirstHeading>
            <HimFirstParagraph className="mb-6">{tt("We’re grateful for the ways God has used Scripture in our own lives. That gratitude shapes what we want to share through Exegesis Project.")}</HimFirstParagraph>
            <HimFirstHeading level={3}>Craig Lynch</HimFirstHeading>
            <HimFirstParagraph className="mb-4">{tt("My name is Craig Lynch and I was born and raised in Minnesota. I am a retired Ironworker with 30 years of experience, a U.S. Army Veteran, husband, dad, and grandpa.")}</HimFirstParagraph>
            <HimFirstParagraph className="mb-4">{tt("But my real story is the Lord rescuing me from a 23-year battle with drugs, alcohol, and sin that began at age 11. When I finally chose to seek God wholeheartedly and surrendered my life to the Lordship of Jesus Christ, He reached down and not only delivered me from a lifestyle filled with sin and destruction but also began showing me my true identity and purpose.")}</HimFirstParagraph>
            <HimFirstParagraph className="mb-6">{tt("The Lord sparked the vision for the Exegesis Project and together with Him First Media Group we built an extraordinary Bible study app. It is authentic and unique, featuring distraction-free tools designed to slow us down and encourage digging deep into God's Word.")}</HimFirstParagraph>
            <HimFirstHeading level={3}>Tom Donovan</HimFirstHeading>
            <HimFirstParagraph>{tt("Tom founded Him First Media Group to put his experience in digital marketing and business development to work serving churches, ministries, and Christian businesses. Through that work, he helps others use digital tools to share the Gospel and connect with the people they serve.")}</HimFirstParagraph>
            <HimFirstParagraph>
              <a
                className="inline-flex min-h-11 items-center gap-2 font-bold text-brand-primary underline underline-offset-4 hover:text-brand-primary-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
                href="https://himfirstmedia.com/"
                target="_blank"
                rel="noopener noreferrer"
              >
                {tt("Visit Him First Media Group")}
                <ExternalLink aria-hidden="true" className="w-4 h-4" />
              </a>
            </HimFirstParagraph>
          </HimFirstAnimated>

          <HimFirstAnimated>
            <HimFirstHeading>{tt("Make Time for God’s Word")}</HimFirstHeading>
            <HimFirstParagraph className="mb-6">{tt("Choose a reading plan and begin with today’s passage. Take a moment to pray, read slowly, and reflect on what you’ve read.")}</HimFirstParagraph>
            <HimFirstCTAButton to="/#plans">{tt("Explore Reading Plans")}</HimFirstCTAButton>
          </HimFirstAnimated>
        </div>
      </HimFirstContentSection>
    </HimFirstMediaPageLayout>
  );
}
