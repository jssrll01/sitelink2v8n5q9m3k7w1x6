import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { FaFacebook, FaInstagram, FaTiktok, FaXTwitter, FaYoutube, FaGithub, FaLinkedin, FaDiscord, FaTelegram, FaWhatsapp, FaFacebookMessenger, FaTwitch, FaSpotify, FaReddit, FaPinterest, FaSnapchat, FaThreads, FaEnvelope, FaPhone, FaGlobe, FaLink, FaLocationDot, FaCakeCandles, FaSchool, FaCircleInfo, FaPlay } from 'react-icons/fa6'

const map = {
  facebook: FaFacebook, instagram: FaInstagram, tiktok: FaTiktok, x: FaXTwitter, youtube: FaYoutube, github: FaGithub,
  linkedin: FaLinkedin, discord: FaDiscord, telegram: FaTelegram, whatsapp: FaWhatsapp, messenger: FaFacebookMessenger,
  twitch: FaTwitch, spotify: FaSpotify, reddit: FaReddit, pinterest: FaPinterest, snapchat: FaSnapchat, threads: FaThreads,
  email: FaEnvelope, phone: FaPhone, website: FaGlobe, custom: FaGlobe, link: FaLink, address: FaLocationDot,
  birthday: FaCakeCandles, school: FaSchool, play: FaPlay
}
export const icon = key => renderToStaticMarkup(createElement(map[key] || FaCircleInfo, { className: 'ic', 'aria-hidden': true }))
