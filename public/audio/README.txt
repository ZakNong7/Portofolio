Taruh file audio MP3 kamu sendiri di folder ini jika ingin mengganti soundscape bawaan, lalu isi path-nya di manifest.json:
{
  "day": "/audio/day.mp3",
  "night": "/audio/night.mp3"
}

Jika nilai keduanya null, situs otomatis memutar soundscape akustik Jepang (petikan senar koto Karplus-Strong, piano hangat, angin pagi / gerimis malam) secara real-time lewat Web Audio API tanpa request audio gagal di browser.
