local uiOpen = false

local function setUI(state, payload)
  uiOpen = state
  SetNuiFocus(state, state)
  SendNUIMessage({
    type = "setVisible",
    visible = state,
    payload = payload or {}
  })
end

-- Open via event externe
RegisterNetEvent('growthcodedev:webstore:open', function(payload)
  payload = payload or {}

  setUI(true, {
    serverName = payload.serverName or Config.ServerName,
    currency = payload.currency or Config.CurrencyName,
    balance = payload.balance or 0,
    player = payload.player or { name = GetPlayerName(PlayerId()) }
  })

  TriggerServerEvent('growthcodedev:webstore:requestCatalog')
  TriggerServerEvent('growthcodedev:webstore:requestBalance')
end)

-- Commande test
RegisterCommand("webstore", function()
  TriggerEvent('growthcodedev:webstore:open', {})
end)

-- Balance
RegisterNetEvent('growthcodedev:webstore:balance', function(coins)
  SendNUIMessage({ type="updateBalance", balance = coins })
end)

-- Catalogue (contient token)
RegisterNetEvent('growthcodedev:webstore:catalog', function(payload)
  SendNUIMessage({ type="setCatalog", payload = payload })
end)

-- Close
RegisterNUICallback("close", function(_, cb)
  TriggerServerEvent('growthcodedev:webstore:close')
  setUI(false, {})
  cb("ok")
end)

-- Checkout
RegisterNUICallback("checkout", function(data, cb)
  TriggerServerEvent('growthcodedev:webstore:checkout', data)
  cb({ ok = true, pending = true })
end)

-- Result
RegisterNetEvent('growthcodedev:webstore:checkoutResult', function(result)
  SendNUIMessage({ type="checkoutResult", result = result })
  if result and result.balance ~= nil then
    SendNUIMessage({ type="updateBalance", balance = result.balance })
  end
end)

-- Notif ESX
RegisterNetEvent('growthcodedev:webstore:notify', function(msg)
  TriggerEvent('esx:showNotification', msg)
end)
