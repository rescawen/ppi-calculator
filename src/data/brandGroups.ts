import appleDevices from "./devices/apple.json" with { type: "json" }
import gameConsoleDevices from "./devices/gameConsole.json" with { type: "json" }
import razerDevices from "./devices/razer.json" with { type: "json" }
import sonyDevices from "./devices/sony.json" with { type: "json" }
import mobileDevices from "./devices/mobile.json" with { type: "json" }
import dellDevices from "./devices/dell.json" with { type: "json" }
import samsungDevices from "./devices/samsung.json" with { type: "json" }
import lgDevices from "./devices/lg.json" with { type: "json" }
import acerDevices from "./devices/acer.json" with { type: "json" }
import asusDevices from "./devices/asus.json" with { type: "json" }
import benqDevices from "./devices/benq.json" with { type: "json" }
import microsoftDevices from "./devices/microsoft.json" with { type: "json" }
import lenovoDevices from "./devices/lenovo.json" with { type: "json" }
import huaweiDevices from "./devices/huawei.json" with { type: "json" }
import miscDevices from "./devices/misc.json" with { type: "json" }
import type { CatalogGroup } from "../components/DevicesList"

export const brandGroups: CatalogGroup[] = [
  ...appleDevices,
  ...gameConsoleDevices,
  ...razerDevices,
  ...sonyDevices,
  ...mobileDevices,
  ...dellDevices,
  ...microsoftDevices,
  ...samsungDevices,
  ...lgDevices,
  ...acerDevices,
  ...asusDevices,
  ...benqDevices,
  ...lenovoDevices,
  ...huaweiDevices,
  ...miscDevices,
]
