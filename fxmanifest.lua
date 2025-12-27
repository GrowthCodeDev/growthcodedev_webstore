fx_version 'cerulean'
game 'gta5'

author 'growthcodedev'
description 'ESX Webstore RP Coins NUI (secure + external events)'
version '1.0.0'

ui_page 'html/index.html'

files {
  'html/index.html',
  'html/style.css',
  'html/app.js',
}

shared_script 'config.lua'
client_script 'client.lua'
server_script 'server.lua'

dependency 'oxmysql'
