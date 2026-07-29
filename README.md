NPM version: 9.5.0

NODE version: 18.15.0

<img width="1191" height="765" alt="image" src="https://github.com/user-attachments/assets/cd622651-088d-4fa7-905a-758cc15c333e" />

## Installation

Install packages:
`npm install`

Run the dev build:
`npm run dev`

## Troubleshooting

During installation in MacOS the executable .app was flagged as malware. The fix is to code sign it:
`codesign --force --deep --sign - node_modules/electron/dist/Electron.app`

If the file doesn't exist, manually run the install.js
`node node_modules/electron/install.js`

Then codesign it. then run it:
`npm run dev`
