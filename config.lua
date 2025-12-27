Config = {}

Config.ServerName = "GrowthCodeDev (Nom de ton serveur)"
Config.CurrencyName = "Coins"

Config.CheckoutCooldownMs = 1500
Config.MaxQtyPerPack = 50

Config.AllowedPayMethods = { coins = true }

add_ace group.admin growthcodedev.webstore.addcoins allow

-- IMPORTANT ESX VEH:
-- Par défaut: table "owned_vehicles" colonnes: owner, plate, vehicle, type, stored
-- Si ton serveur est différent -> adapte Config.Vehicle.*
Config.Vehicle = {
  OwnedVehiclesTable = "owned_vehicles",
  OwnerColumn = "owner",
  PlateColumn = "plate",
  VehicleColumn = "vehicle",
  TypeColumn = "type",        -- parfois "type" existe, sinon mets nil
  StoredColumn = "stored",    -- parfois "stored" existe, sinon mets nil
  DefaultType = "car",
  DefaultStoredValue = 1
}

-- Catalogue OFFICIEL (vérité serveur)
Config.Packs = {
  vip_bronze = {
    label = "VIP Bronze",
    description = "Badge VIP + petits boosts RP.",
    category = "VIP",
    tags = {"VIP"},
    price = 490,
    actions = {
      { type="vip", level="bronze" } -- event externe
    }
  },

  vip_silver = {
    label = "VIP Silver",
    description = "Accès VIP + bonus salaire + queue.",
    category = "VIP",
    tags = {"VIP","Queue"},
    price = 990,
    actions = {
      { type="vip", level="silver" }
    }
  },

  vip_diamond = {
    label = "VIP Diamond",
    description = "Premium: queue + jobs + skin VIP.",
    category = "VIP",
    tags = {"VIP","Premium"},
    price = 2490,
    actions = {
      { type="vip", level="diamond" },
      { type="money", account="bank", amount=15000 }, -- exemple
    }
  },

  pack_starter = {
    label = "Pack Starter",
    description = "Boost économie RP + starter kit.",
    category = "Économie",
    tags = {"Début"},
    price = 350,
    actions = {
      { type="money", account="cash", amount=2500 },
      { type="item", name="water", count=5 },
      { type="item", name="sandwich", count=3 },
    }
  },

  car_sport = {
    label = "Véhicule Sport",
    description = "Un véhicule sport RP (ajout garage).",
    category = "Véhicules",
    tags = {"Car"},
    price = 1200,
    actions = {
      { type="vehicle", model="sultan" } -- modèle spawn GTA
    }
  },

  house_basic = {
    label = "Maison (Basic)",
    description = "Propriété RP (hook externe).",
    category = "Services",
    tags = {"Housing"},
    price = 1400,
    actions = {
      { type="event", name="growthcodedev:webstore:grantHouse", data={ tier="basic" } }
    }
  }
}

Config.Promos = {
  WELCOME10 = { type="percent", value=10 },
  VIP20     = { type="percent", value=20 },
  SAVE200   = { type="flat", value=200 },
}
