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
import portableDevices from "./devices/portables.json" with { type: "json" }
import miscDevices from "./devices/misc.json" with { type: "json" }
import { foldableGroups, toPanelEntry } from "./foldables"
import type { CatalogEntry, CatalogGroup } from "../components/DevicesList"

const sourceGroups: CatalogGroup[] = [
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
  ...portableDevices,
  ...miscDevices,
  ...foldableGroups.map(({ brand, devices }) => ({
    brand,
    devices: devices.flatMap((device) => device.panels.map((panel) => toPanelEntry(device, panel))),
  })),
]

const devicesByBrand = new Map<string, CatalogEntry[]>()
for (const { brand, devices } of sourceGroups) {
  devicesByBrand.set(brand, [...(devicesByBrand.get(brand) ?? []), ...devices])
}

/** One group per brand, even when its devices are spread over several data files. */
export const brandGroups: CatalogGroup[] = Array.from(devicesByBrand, ([brand, devices]) => ({ brand, devices }))
