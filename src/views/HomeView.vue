<script setup>
import HeroSection from '@/components/HeroSection.vue'
import ServicesSection from '@/components/ServicesSection.vue'
import EquipmentList from '@/components/EquipmentList.vue'
import FeaturesSection from '@/components/FeaturesSection.vue'
import AreaCoverage from '@/components/AreaCoverage.vue'
import FaqSection from '@/components/FaqSection.vue'
import ProjectPreview from '@/components/ProjectPreview.vue'
import ContactSection from '@/components/ContactSection.vue'
import { homeFaqs } from '@/data/services'
import { faqSchema, useSeo } from '@/utils/seo'

useSeo({
  path: '/',
  structuredData: [
    {
      '@type': 'CollectionPage',
      name: 'Restu Production — Sewa Perlengkapan Event & Dekorasi Custom Wonosobo',
      url: 'https://restuproduction.com/',
      isPartOf: { '@id': 'https://restuproduction.com/#website' },
    },
    faqSchema(homeFaqs),
  ],
})
</script>

<template>
  <div class="home">
    <HeroSection />
    <ServicesSection />
    <EquipmentList />
    <FeaturesSection />
    <AreaCoverage teaser />
    <ProjectPreview />
    <FaqSection :items="homeFaqs" />
    <ContactSection />
  </div>
</template>
