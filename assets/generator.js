(function () {
	const { buildSignature, findMissingImages, HOSTED_BASE, LOCAL_BASE } = window.CmaSignature
	const countries = window.CmaCountries
	const $ = (id) => document.getElementById(id)
	const form = $('sig-form')
	let imageBase = HOSTED_BASE

	function normaliseLinkedin(value) {
		if (!value) return ''
		try {
			const url = new URL(/^https?:\/\//i.test(value) ? value : 'https://' + value)
			return /(^|\.)linkedin\.com$/i.test(url.hostname) ? url.href : null
		} catch {
			return null
		}
	}

	function readForm() {
		const value = (id) => $(id).value.trim()
		return {
			name: value('form-fullname'),
			designation: value('form-designation'),
			phone: countries.toInternational(value('form-phone'), value('form-country')),
			linkedin: normaliseLinkedin(value('form-linkedin')),
			address: value('form-address'),
		}
	}

	function getErrors(data) {
		const digits = data.phone.replace(/\D/g, '').length
		return {
			'form-phone':
				!data.phone || (/^[+\d\s()-]+$/.test(data.phone) && digits >= 7 && digits <= 15)
					? ''
					: 'Enter a valid number, e.g. 98765 43210.',
			'form-linkedin': data.linkedin === null ? 'Enter a linkedin.com profile link.' : '',
		}
	}

	function showCountryCode() {
		const country = countries.get($('form-country').value)
		$('country-code').textContent = `${country.iso} ${countries.formatDial(country.dial)}`
	}

	function showError(id, message) {
		$(id).setAttribute('aria-invalid', String(Boolean(message)))
		$(id + '-error').textContent = message
	}

	function previewHtml(base) {
		const data = readForm()
		return buildSignature(
			{ ...data, name: data.name || 'Your Name', designation: data.designation || 'Your Designation' },
			base,
		)
	}

	function render() {
		showCountryCode()
		$('signature-preview').innerHTML = previewHtml(imageBase)
	}

	countries.list.forEach(({ iso, dial, name }) => {
		$('form-country').add(new Option(`${name} (${countries.formatDial(dial)})`, iso, iso === 'IN', iso === 'IN'))
	})

	// If someone enters a full +number, move its code into the dropdown.
	$('form-phone').addEventListener('change', (event) => {
		const value = event.target.value.trim()
		const parsed = value.startsWith('+') && countries.parse(value, $('form-country').value)
		if (!parsed) return
		$('form-country').value = parsed.iso
		event.target.value = parsed.local
		render()
	})

	form.addEventListener('input', (event) => {
		if (event.target.getAttribute('aria-invalid') === 'true') {
			showError(event.target.id, getErrors(readForm())[event.target.id])
		}
		render()
	})

	form.addEventListener('change', (event) => {
		const errors = getErrors(readForm())
		if (event.target.value && event.target.id in errors) showError(event.target.id, errors[event.target.id])
	})

	form.addEventListener('submit', (event) => event.preventDefault())

	// Browsers add page styles to copied HTML. Replace it with the clean signature,
	// which keeps the hosted image URLs and stays under Gmail's size limit.
	document.addEventListener('copy', (event) => {
		const selection = window.getSelection()
		const preview = $('signature-preview')
		if (event.target.closest?.('input') || selection.isCollapsed || !selection.containsNode(preview, true)) return
		event.clipboardData.setData('text/html', previewHtml(HOSTED_BASE))
		event.clipboardData.setData('text/plain', preview.innerText)
		event.preventDefault()
	})

	render()

	// If any hosted image is missing, preview with the local copies and warn people.
	findMissingImages().then((missing) => {
		if (!missing.length) return
		imageBase = LOCAL_BASE
		$('missing-images').textContent = missing.join(', ')
		$('hosting-alert').hidden = false
		render()
	})
})()
