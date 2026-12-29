const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// The website's framework-free data, pricing and models live in ../src/core.
// Watch only that folder, and always resolve packages from mobile/node_modules.
config.watchFolders = [...(config.watchFolders ?? []), path.resolve(__dirname, "../src/core")];
config.resolver.nodeModulesPaths = [path.resolve(__dirname, "node_modules")];

module.exports = config;
