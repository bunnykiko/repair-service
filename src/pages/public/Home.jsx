import { useState } from 'react'
import Hero from '../../components/public/Hero'
import Services from '../../components/public/Services'
import Prices from '../../components/public/Prices'
import StatusCheck from '../../components/public/StatusCheck'
import RequestForm from '../../components/public/RequestForm'
import Reviews from '../../components/public/Reviews'
import Faq from '../../components/public/Faq'
import { scrollToId } from '../../data/site'

export default function Home() {
  const [prefill, setPrefill] = useState(null)
  const [trackId, setTrackId] = useState('')

  // Клиент нажал на цену — переносим ремонт в форму
  const pickRepair = (problem) => {
    setPrefill({ problem, t: Date.now() })
    scrollToId('request')
  }

  return (
    <>
      <Hero />
      <Services />
      <Prices onPick={pickRepair} />
      <StatusCheck initial={trackId} />
      <RequestForm prefill={prefill} onCreated={setTrackId} />
      <Reviews />
      <Faq />
    </>
  )
}