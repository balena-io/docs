#!/usr/bin/env node

const { writeFile, readFile, readdir, unlink } = require('fs/promises');
const path = require('path');
const { getSdk } = require('balena-sdk');
const Handlebars = require('handlebars');
const { updateSummaryFileWithItems } = require('./utils');

const LANGUAGES = require('../config/dictionaries/language.json');

const CLI_LATEST_VERSION_URL =
	'https://api.github.com/repos/balena-io/balena-cli/releases/latest';
const DEVICE_IMG_URL = '/img/device/';
const DEVICE_IMG_PATH = '../pages/.gitbook/assets/';
const GUIDE_TEMPLATE_FILE_PATH = '../templates/getting-started.md';
const WHAT_YOU_NEED_TEMPLATE_PATH = '../templates/whatYouNeed/';
const DEVICE_LIST_TEMPLATE_PATH = '../templates/device-list.md';
const GUIDES_DEST_FOLDER = '../pages/learn/getting-started/';
const DEVICE_LIST_DEST_FOLDER = '../pages/reference/hardware/';
const TROUBLESHOOTING_TEMPLATE_PATH = '../templates/troubleshooting.md';
const TROUBLESHOOTING_TEMPLATE_DT_PATH = '../templates/troubleshooting/';
const TROUBLESHOOTING_DEST_FOLDER = '../pages/faq/troubleshooting/';
const CONFIG_LIST_TEMPLATE_PATH = '../templates/config-list.md';
const CONFIG_LIST_DEST_FOLDER =
	'../pages/reference/supervisor/configuration-list/';
const OS_DOWNLOAD_LIST_DEST_FILE = '../pages/reference/os/os-download-list.md';

Handlebars.registerHelper('isImage', function (str) {
	if (typeof str !== 'string') return false;
	// .trim() removes spaces, tabs, and newlines from the start/end
	return str.trim().startsWith('<img');
});

const balena = getSdk({
	apiUrl: 'https://api.balena-cloud.com/',
	dataDirectory: '/opt/local/balena',
});

const baseType = {
	png: 'png',
	jpg: 'jpg',
	jpeg: 'jpg',
	'svg+xml': 'svg',
	svg: 'svg',
};

/**
 * Code modified from https://github.com/douzi8/base64-img/blob/master/base64-img.js
 */
function img(data) {
	const reg = /^data:image\/([\w+]+);base64,([\s\S]+)/;
	const match = data.match(reg);

	if (!match) {
		throw new Error('image base64 data error');
	}

	const extname = baseType[match[1]] ? baseType[match[1]] : match[1];

	return {
		extname: '.' + extname,
		base64: match[2],
	};
}

/**
 * Using Data URI for SVG in base64 encoding lead to one of the components in stack stripping/
 * sanitizing the deviceType logos when testing locally. It's yet to be investigated as to why
 * the `src` tag was being stripped when testing locally but till then using this method to
 * convert base64 Data URI to SVG which is not ideal
 *
 * @param {*} data
 * @param {*} name
 * @returns
 */
const svgCreator = async function (data, name) {
	const result = img(data);
	const filePathContract = path.join(DEVICE_IMG_URL, name + result.extname);
	const filePathActual = path.join(
		__dirname,
		DEVICE_IMG_PATH + 'dt-' + name + result.extname,
	);

	await writeFile(filePathActual, result.base64, { encoding: 'base64' });

	// return path of the image for the contracts
	return filePathContract;
};

const etcherLinkInstruction = `[Etcher](https://etcher.balena.io/)`;
const sdCardInstruction = `Insert the freshly flashed SD card into`;

/**
 * Adds gifs and screenshots where needed in the provisioning instructions.
 * Converting to markdown first because the markdown converter unintentially escapes characters
 * in existing markdown tags which lead to broken markdown
 *
 * @param {*} instructions
 * @returns
 */
function prepareInstructions(instructions) {
	// Convert HTML to markdown
	// Create a markdown list of all instructions
	// trying to bypass node-html- as gitbook should be able to interpret html
	// instructions = instructions.map(instruction => `- ${NodeHtmlMarkdown.translate(instruction)}`)

	// Add etcher flashing GIF to instructions
	const etcherIndex = instructions.findIndex((instruction) =>
		instruction.includes(etcherLinkInstruction),
	);
	// findIndex returns -1 as output when the element can't be found
	if (etcherIndex !== -1) {
		instructions.splice(
			etcherIndex + 1,
			0,
			`\n<img src="../../.gitbook/assets/etcher-flashing.gif" alt="etcher flashing">\n`,
		);
	}

	// Add SD card GIF to instructions
	const sdCardIndex = instructions.findIndex((instruction) =>
		instruction.includes(sdCardInstruction),
	);
	if (sdCardIndex !== -1) {
		instructions.splice(
			sdCardIndex + 1,
			0,
			`\n<img src="../../.gitbook/assets/insert-sd.gif" alt="insert SD card">\n`,
		);
	}

	return instructions;
}

/**
 *
 * Creates a device type contracts specifically to be used for Docs at build time
 * These contracts are used to populate dropdown present in
 */
async function supportedDeviceTypeContract() {
	const contracts = await balena.models.deviceType.getAllSupported({
		$select: ['contract', 'logo'],
	});

	const deviceTypes = await Promise.all(
		contracts.map(async (contract) => ({
			id: contract.contract.slug,
			name: contract.contract.name,
			arch: contract.contract.data.arch,
			// bootMedia: bootMediaDecider(contract.contract.data.media, contract.contract.data.flashProtocol),
			icon: await svgCreator(contract.logo, contract.contract.slug),
			// icon: base64Decorder(contract.logo),
			instructions: prepareInstructions(
				await balena.models.deviceType.getInstructions(contract.contract.slug),
			),
		})),
	);

	console.log('✅ Fetched device type contracts');

	return deviceTypes;
}

const getLatestCLIVersion = async () => {
	try {
		const response = await fetch(CLI_LATEST_VERSION_URL);
		if (!response.ok) {
			throw new Error(`Response status: ${response.status}`);
		}

		const result = await response.json();
		return result['tag_name'];
	} catch (error) {
		console.error(error.message);
	}
};

/**
 * Empty the given directory (keep the README file)
 * @returns {Promise<void>}
 */
const emptyDirectory = async (folder) => {
	for (const file of await readdir(path.join(__dirname, folder))) {
		if (file !== 'README.md') {
			await unlink(path.join(path.join(__dirname, folder), file));
		}
	}
};

const generateGettingStartedGuides = async (deviceTypes) => {
	const latestCLIVersion = await getLatestCLIVersion();
	const tmpl = await readFile(path.join(__dirname, GUIDE_TEMPLATE_FILE_PATH));
	const template = Handlebars.compile(tmpl.toString());

	// Empty Getting Started Guides Directory (except for the README file)
	await emptyDirectory(GUIDES_DEST_FOLDER);

	await Promise.all(
		deviceTypes.map(async (deviceType) => {
			let whatYouNeedSection;
			try {
				const whatYouNeedMdFile = await readFile(
					path.join(
						__dirname,
						WHAT_YOU_NEED_TEMPLATE_PATH,
						`${deviceType['id']}.md`,
					),
				);
				const whatYouNeedTemplate = Handlebars.compile(
					whatYouNeedMdFile.toString(),
				);
				whatYouNeedSection = whatYouNeedTemplate({
					$device: deviceType,
				});
			} catch (e) {
				// not all devices have specific "what you'll need" sections, in that case the template falls back to default content
			}

			const compiledTemplate = template({
				$languages: LANGUAGES,
				$device: deviceType,
				$latestCLIVersion: latestCLIVersion,
				$whatYouNeed: whatYouNeedSection,
			});
			await writeFile(
				path.join(__dirname, GUIDES_DEST_FOLDER, `${deviceType['id']}.md`),
				compiledTemplate,
			);
		}),
	);

	console.log(`✅ Generated Getting Started guides in ${GUIDES_DEST_FOLDER}`);

	// Update section in SUMMARY.md
	await updateSummaryFileWithItems(
		deviceTypes,
		'Getting Started',
		'learn/getting-started',
		(deviceTypeName) => `Getting started with ${deviceTypeName}`,
	);
};

const generateTroubleshootingPages = async (deviceTypes) => {
	const troubleshootingFile = await readFile(
		path.join(__dirname, TROUBLESHOOTING_TEMPLATE_PATH),
	);
	const template = Handlebars.compile(troubleshootingFile.toString());

	await emptyDirectory(TROUBLESHOOTING_DEST_FOLDER);

	await Promise.all(
		deviceTypes.map(async (deviceType) => {
			let deviceSpecificContent;
			try {
				const troubleshootingMdFile = await readFile(
					path.join(
						__dirname,
						TROUBLESHOOTING_TEMPLATE_DT_PATH,
						`${deviceType['id']}.md`,
					),
				);
				const troubleshootingTemplate = Handlebars.compile(
					troubleshootingMdFile.toString(),
				);
				deviceSpecificContent = troubleshootingTemplate({
					$device: deviceType,
				});
			} catch (e) {
				// not all devices have a specific troubleshooting page
			}
			const compiledTemplate = template({
				$device: deviceType,
				$deviceSpecificContent: deviceSpecificContent,
			});
			await writeFile(
				path.join(
					__dirname,
					TROUBLESHOOTING_DEST_FOLDER,
					`${deviceType['id']}.md`,
				),
				compiledTemplate,
			);
		}),
	);

	console.log(
		`✅ Generated Troubleshooting pages in ${TROUBLESHOOTING_DEST_FOLDER}`,
	);

	await updateSummaryFileWithItems(
		deviceTypes,
		'Troubleshooting',
		'faq/troubleshooting',
		(deviceTypeName) => `Troubleshooting information for ${deviceTypeName}`,
	);
};

const generateConfigListPages = async (deviceTypes) => {
	await emptyDirectory(CONFIG_LIST_DEST_FOLDER);

	await Promise.all(
		deviceTypes.map(async (deviceType) => {
			const apiEndPoint = `https://api.balena-cloud.com/config/vars?deviceType=${deviceType.id}`;
			const response = await fetch(apiEndPoint);
			if (!response.ok) {
				throw new Error(`Response status: ${response.status}`);
			}

			const result = await response.json();

			const variables = [];

			// Construct the list of variables
			Object.keys(result.configVarSchema.properties).forEach((key) => {
				const variable = result.configVarSchema.properties[key];
				variables.push({
					name: key,
					description: variable.hasOwnProperty('description')
						? variable.description
						: 'No description available',
					willReboot:
						variable.hasOwnProperty('will_reboot') && variable.will_reboot
							? 'Yes'
							: 'No',
					type: Array.isArray(variable.enum)
						? variable.enum.join(', ')
						: variable.type,
					default: variable.hasOwnProperty('default') ? variable.default : '',
				});
			});

			const tmpl = await readFile(
				path.join(__dirname, CONFIG_LIST_TEMPLATE_PATH),
			);
			const template = Handlebars.compile(tmpl.toString());
			const compiledTemplate = template({
				$variables: variables,
			});
			await writeFile(
				path.join(__dirname, CONFIG_LIST_DEST_FOLDER, `${deviceType.id}.md`),
				compiledTemplate,
			);
		}),
	);

	console.log(`✅ Generated Device list in ${CONFIG_LIST_DEST_FOLDER}`);

	await updateSummaryFileWithItems(
		deviceTypes,
		'Configuration List',
		'reference/supervisor/configuration-list',
		(deviceTypeName) => `Configuration List for ${deviceTypeName}`,
	);
};

const generateDeviceListPage = async (deviceTypes) => {
	const tmpl = await readFile(path.join(__dirname, DEVICE_LIST_TEMPLATE_PATH));
	const template = Handlebars.compile(tmpl.toString());
	const compiledTemplate = template({
		deviceTypes,
	});
	await writeFile(
		path.join(__dirname, DEVICE_LIST_DEST_FOLDER, 'devices.md'),
		compiledTemplate,
	);
	console.log(
		`✅ Generated Device list in ${DEVICE_LIST_DEST_FOLDER}devices.md`,
	);
};

const generateESRSupportedDevicesPartial = async () => {
	const response = await fetch(
		'https://api.balena-cloud.com/v7/device_type?$select=name,slug,logo&$expand=is_of__cpu_architecture($select=slug)&$filter=is_default_for__application/any(idfa:((idfa/is_host%20eq%20true)%20and%20(idfa/is_archived%20eq%20false)%20and%20(idfa/owns__release/any(r:(status%20eq%20%27success%27)%20and%20(is_final%20eq%20true)%20and%20(is_invalidated%20eq%20false))))%20and(contains(idfa/app_name,%27-esr%27)))&$orderby=name%20asc',
	);
	if (!response.ok) {
		throw new Error(`Response status: ${response.status}`);
	}

	const deviceTypes = (await response.json())['d'];

	const tmpl = await readFile(
		path.join(__dirname, '../templates/device-list.md'),
	);
	const template = Handlebars.compile(tmpl.toString());
	const compiledTemplate = template({
		deviceTypes: deviceTypes.map((dt) => ({
			id: dt.slug,
			name: dt.name,
			arch: dt.is_of__cpu_architecture[0].slug,
		})),
	});
	await writeFile(
		path.join(__dirname, '../pages/.gitbook/includes/esr-supported-devices.md'),
		compiledTemplate,
	);
	console.log(
		`✅ Generated ESR Supported Devices partial in ${'../pages/.gitbook/includes/esr-supported-devices.md'}`,
	);
};

/**
 * Builds a download link for the given device type and OS release.
 * Returns null when no matching release exists.
 */
const getOsDownloadLink = (deviceTypeSlug, osVersion, developmentMode) => {
	if (!osVersion) {
		return null;
	}
	return (
		`https://api.balena-cloud.com/download?deviceType=${deviceTypeSlug}` +
		`&version=${encodeURIComponent(osVersion.raw_version)}&fileType=.zip` +
		(developmentMode ? '&developmentMode=true' : '')
	);
};

/**
 * Escapes characters that would break a markdown table cell
 */
const escapeTableCell = (str) => String(str).replace(/\|/g, '\\|');

/**
 * Generates a markdown table listing the latest balenaOS release for every
 * supported device type, with production and development download links.
 */
const generateOsDownloadListPage = async (deviceTypes) => {
	const osVersionsByDeviceType = await balena.models.os.getAvailableOsVersions(
		deviceTypes.map((deviceType) => deviceType.id),
	);

	const rows = [...deviceTypes]
		.sort((a, b) => a.name.localeCompare(b.name))
		.map((deviceType) => {
			const osVersions = (osVersionsByDeviceType[deviceType.id] || []).filter(
				(v) => v.osType !== 'esr',
			);
			const latestVersion = osVersions[0];
			if (!latestVersion) {
				return null;
			}

			// Older releases have separate prod/dev variants, newer ones are unified
			const versionByVariant = osVersions
				.filter((v) => v.strippedVersion === latestVersion.strippedVersion)
				.reduce(
					(acc, v) => ({ ...acc, [v.variant ? v.variant : 'unified']: v }),
					{},
				);
			const prodLink = getOsDownloadLink(
				deviceType.id,
				versionByVariant['unified'] || versionByVariant['prod'],
				false,
			);
			const devLink = getOsDownloadLink(
				deviceType.id,
				versionByVariant['unified'] || versionByVariant['dev'],
				true,
			);
			if (!prodLink && !devLink) {
				return null;
			}

			const name =
				deviceType.id === 'raspberry-pi'
					? 'Raspberry Pi (v1 and Zero)'
					: deviceType.name;
			const links = [
				prodLink && `[Production](${prodLink})`,
				devLink && `[Development](${devLink})`,
			]
				.filter(Boolean)
				.join(' ');

			return `| <img src="../../.gitbook/assets/dt-${deviceType.id}.svg" data-size="line"> ${escapeTableCell(name)} | balenaOS ${escapeTableCell(latestVersion.strippedVersion)} | ${escapeTableCell(deviceType.arch)} | ${links} |`;
		})
		.filter(Boolean);

	const content = [
		'---',
		'title: balenaOS download list',
		'excerpt: Download the latest balenaOS release for every supported device type',
		'---',
		'',
		'# balenaOS download list',
		'',
		'| Device name | Deployment release | Architecture | Download |',
		'| ----------- | ------------------ | ------------ | -------- |',
		...rows,
		'',
	].join('\n');

	await writeFile(path.join(__dirname, OS_DOWNLOAD_LIST_DEST_FILE), content);
	console.log(`✅ Generated OS download list in ${OS_DOWNLOAD_LIST_DEST_FILE}`);
};

/**
 * This is where the script starts
 */
(async () => {
	const deviceTypes = await supportedDeviceTypeContract();

	// 1. Getting started guides
	await generateGettingStartedGuides(deviceTypes);

	// 2. Troubleshooting pages
	await generateTroubleshootingPages(deviceTypes);

	// 3. Config list pages
	await generateConfigListPages(deviceTypes);

	// 4. Device type list page
	await generateDeviceListPage(deviceTypes);

	// 5. ESR Supported Device Types partial
	await generateESRSupportedDevicesPartial();

	// 6. OS download list page
	await generateOsDownloadListPage(deviceTypes);
})();
