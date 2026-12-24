/* ISO country code -> phone dialling code. Names come from the browser (Intl.DisplayNames). */
window.CmaCountries = (() => {
	const CODES =
		'AF93 AX358 AL355 DZ213 AS1684 AD376 AO244 AI1264 AG1268 AR54 AM374 AW297 AU61 AT43 AZ994 ' +
		'BS1242 BH973 BD880 BB1246 BY375 BE32 BZ501 BJ229 BM1441 BT975 BO591 BA387 BW267 BR55 IO246 VG1284 BN673 BG359 BF226 BI257 ' +
		'KH855 CM237 CA1 CV238 BQ599 KY1345 CF236 TD235 CL56 CN86 CX61 CC61 CO57 KM269 CG242 CD243 CK682 CR506 CI225 HR385 CU53 CW599 CY357 CZ420 ' +
		'DK45 DJ253 DM1767 DO1 EC593 EG20 SV503 GQ240 ER291 EE372 SZ268 ET251 FK500 FO298 FJ679 FI358 FR33 GF594 PF689 ' +
		'GA241 GM220 GE995 DE49 GH233 GI350 GR30 GL299 GD1473 GP590 GU1671 GT502 GG44 GN224 GW245 GY592 HT509 HN504 HK852 HU36 ' +
		'IS354 IN91 ID62 IR98 IQ964 IE353 IM44 IL972 IT39 JM1876 JP81 JE44 JO962 KZ7 KE254 KI686 XK383 KW965 KG996 ' +
		'LA856 LV371 LB961 LS266 LR231 LY218 LI423 LT370 LU352 MO853 MG261 MW265 MY60 MV960 ML223 MT356 MH692 MQ596 MR222 MU230 YT262 MX52 FM691 MD373 MC377 MN976 ME382 MS1664 MA212 MZ258 MM95 ' +
		'NA264 NR674 NP977 NL31 NC687 NZ64 NI505 NE227 NG234 NU683 NF672 KP850 MK389 MP1670 NO47 OM968 PK92 PW680 PS970 PA507 PG675 PY595 PE51 PH63 PL48 PT351 PR1 QA974 ' +
		'RE262 RO40 RU7 RW250 BL590 SH290 KN1869 LC1758 MF590 PM508 VC1784 WS685 SM378 ST239 SA966 SN221 RS381 SC248 SL232 SG65 SX1721 SK421 SI386 SB677 SO252 ZA27 KR82 SS211 ES34 LK94 SD249 SR597 SJ47 SE46 CH41 SY963 ' +
		'TW886 TJ992 TZ255 TH66 TL670 TG228 TK690 TO676 TT1868 TN216 TR90 TM993 TC1649 TV688 UG256 UA380 AE971 GB44 US1 VI1340 UY598 UZ998 VU678 VA39 VE58 VN84 WF681 EH212 YE967 ZM260 ZW263'

	// Which country to pick when a pasted number's code is shared by several.
	const PRIMARY = ['US', 'GB', 'RU', 'IT', 'AU', 'FI', 'NO', 'MA', 'RE', 'GP', 'CW']
	// Common countries where a leading 0 is only dialled domestically.
	const TRUNK_ZERO = ['IN', 'GB', 'AE', 'SA', 'TR', 'TH', 'DE', 'FR', 'AU', 'NZ', 'ZA', 'PK', 'BD', 'LK', 'ID', 'MY', 'PH', 'KE', 'NG', 'EG']

	const names = new Intl.DisplayNames(['en'], { type: 'region' })
	const list = CODES.split(' ')
		.map((entry) => ({ iso: entry.slice(0, 2), dial: entry.slice(2), name: names.of(entry.slice(0, 2)) }))
		.sort((a, b) => a.name.localeCompare(b.name, 'en'))
	const get = (iso) => list.find((country) => country.iso === iso)

	// "1242" is +1 followed by an area code, so show it as "+1 242".
	const formatDial = (dial) => '+' + (/^1\d{3}$/.test(dial) ? '1 ' + dial.slice(1) : dial)

	// Splits "+44 7700 900123" into a country and the local number.
	function parse(value, currentIso) {
		const digits = value.replace(/\D/g, '')
		const matches = list.filter(({ dial }) => digits.startsWith(dial))
		if (!matches.length) return null
		const longest = Math.max(...matches.map(({ dial }) => dial.length))
		const best = matches.filter(({ dial }) => dial.length === longest)
		const country =
			best.find(({ iso }) => iso === currentIso) || best.find(({ iso }) => PRIMARY.includes(iso)) || best[0]
		let rest = value.replace(/^\s*\+/, '')
		for (let left = longest; left > 0; rest = rest.slice(1)) if (/\d/.test(rest[0])) left--
		return { iso: country.iso, local: rest.replace(/^[\s()-]+(?=\d)/, '').trim() }
	}

	function toInternational(value, iso) {
		if (!value || value.startsWith('+')) return value
		const local = TRUNK_ZERO.includes(iso) ? value.replace(/^0/, '') : value
		return `${formatDial(get(iso).dial)} ${local}`
	}

	return { list, get, formatDial, parse, toInternational }
})()
