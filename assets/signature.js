/* Shared email signature template, used by index.html and help.html. */
(function () {
	// Public location of the images in assets/signature/. Emails need absolute URLs.
	const HOSTED_BASE = 'https://luxora-website.s3.ap-south-1.amazonaws.com/media/'
	const LOCAL_BASE = 'assets/signature/'

	const IMAGES = [
		'cma-sig-banner.png',
		'cma-sig-linkedin.png',
		'cma-sig-instagram.png',
		'cma-sig-facebook.png',
		'cma-sig-google.png',
		'cma-sig-trustpilot-star.png',
	]

	const ADDRESSES = {
		india: '4th Floor, Yashada Business Zone, Baner, Pune, 411045',
		usa: 'CureMeAbroad Inc 8 The Green, Suite A, Dover, DE 19901',
	}

	const LINKS = {
		website: 'https://curemeabroad.com/',
		privacy: 'https://curemeabroad.com/privacy-policy',
		terms: 'https://curemeabroad.com/terms-of-use',
		trustpilot: 'https://www.trustpilot.com/review/curemeabroad.com',
		google: 'https://g.page/r/CdcHj8nzvnyEEBM/review',
		linkedin: 'https://www.linkedin.com/company/curemeabroad/',
		instagram: 'https://www.instagram.com/curemeabroad/',
		facebook: 'https://www.facebook.com/curemeabroad',
	}

	const COMPANY_PHONE = '+1 805 900 0810'

	const escapeHtml = (value) =>
		String(value).replace(
			/[&<>"']/g,
			(c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
		)

	const telHref = (phone) => 'tel:' + phone.replace(/[^\d+]/g, '')

	// Tables and inline styles only: email clients drop stylesheets and flex/grid.
	// Keep the output compact, Gmail rejects signatures over 10,000 characters.
	function buildSignature(data, base = HOSTED_BASE) {
		// Black text is recoloured by email apps in dark mode; text inside images is not.
		const color = '#000000'
		const table = 'cellpadding="0" cellspacing="0" border="0"'
		const small = `font-family:Metropolis,Arial,sans-serif;font-size:11px;line-height:16px;letter-spacing:-0.3px;color:${color};`

		const image = (file, alt, width, height) =>
			`<img src="${base}${file}" alt="${alt}" width="${width}" height="${height}" style="display:block;border:0;width:${width}px;height:${height}px;">`
		const badge = (href, img, gap) =>
			`<td valign="middle" style="padding:0 0 0 ${gap}px;"><a href="${href}" target="_blank" style="text-decoration:none;">${img}</a></td>`
		const textLink = (href, label, decoration = 'none') =>
			`<a href="${href}" target="_blank" style="color:${color};text-decoration:${decoration};white-space:nowrap;">${label}</a>`

		const phone = data.phone
			? `&nbsp; | &nbsp;<a href="${telHref(data.phone)}" style="color:${color};text-decoration:none;white-space:nowrap;">${escapeHtml(data.phone)}</a>`
			: ''
		const personalLinkedin = data.linkedin
			? badge(escapeHtml(data.linkedin), image('cma-sig-linkedin.png', 'My LinkedIn', 15, 15), 7)
			: ''

		return (
			`<table ${table} width="760" style="width:100%;max-width:760px;border-collapse:collapse;">` +
			`<tr><td valign="bottom" style="padding:0 0 8px 1px;">` +
			`<div style="font-family:Poppins,Arial,sans-serif;font-size:32px;line-height:38px;font-weight:700;color:${color};">${escapeHtml(data.name.toUpperCase())}</div>` +
			`<table ${table}><tr><td valign="middle" style="font-family:Inter,Arial,sans-serif;font-size:14px;line-height:18px;color:${color};">${escapeHtml(data.designation)}${phone}</td>${personalLinkedin}</tr></table>` +
			`</td><td valign="bottom" align="right" style="padding:0 12px 6px 12px;">` +
			`<table ${table} align="right"><tr>` +
			badge(LINKS.trustpilot, image('cma-sig-trustpilot-star.png', '', 21, 20), 0) +
			`<td valign="middle" style="padding:0 0 0 3px;font-family:Arial,sans-serif;font-size:16px;line-height:20px;font-weight:700;letter-spacing:-0.5px;">${textLink(LINKS.trustpilot, 'Trustpilot')}</td>` +
			badge(LINKS.google, image('cma-sig-google.png', 'Google Reviews', 57, 32), 16) +
			badge(LINKS.linkedin, image('cma-sig-linkedin.png', 'LinkedIn', 18, 18), 18) +
			badge(LINKS.instagram, image('cma-sig-instagram.png', 'Instagram', 18, 18), 12) +
			badge(LINKS.facebook, image('cma-sig-facebook.png', 'Facebook', 18, 18), 12) +
			`</tr></table></td></tr>` +
			`<tr><td colspan="2" style="padding:0;"><a href="${LINKS.website}" target="_blank" style="text-decoration:none;">` +
			`<img src="${base}cma-sig-banner.png" alt="CureMeAbroad" width="760" style="display:block;border:0;width:100%;max-width:760px;height:auto;"></a></td></tr>` +
			`<tr><td colspan="2" style="padding:8px 4px 0 1px;"><table ${table} width="100%"><tr>` +
			`<td style="${small}">${ADDRESSES[data.address]}</td>` +
			`<td align="center" style="${small}padding:0 12px;">${textLink(LINKS.privacy, 'Privacy Policy', 'underline')} &nbsp; ${textLink(LINKS.terms, 'Terms &amp; Conditions', 'underline')}</td>` +
			`<td align="right" style="${small}">${textLink(telHref(COMPANY_PHONE), COMPANY_PHONE)} &nbsp;|&nbsp; ${textLink(LINKS.website, 'www.curemeabroad.com')}</td>` +
			`</tr></table></td></tr></table>`
		)
	}

	// Resolves to the file names that are not publicly reachable yet.
	function findMissingImages() {
		const check = (file) =>
			new Promise((resolve) => {
				const img = new Image()
				img.onload = () => resolve(null)
				img.onerror = () => resolve(file)
				img.src = HOSTED_BASE + file
			})
		return Promise.all(IMAGES.map(check)).then((files) => files.filter(Boolean))
	}

	window.CmaSignature = { buildSignature, findMissingImages, HOSTED_BASE, LOCAL_BASE }
})()
