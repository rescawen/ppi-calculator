import { foldableFormNames, toPanelEntry, type FoldableGroup } from "../data/foldables"
import { CatalogEntryLink, CatalogGroupBox } from "./DevicesList"

/** Foldables grouped by brand, with every screen of a device listed under its name. */
export default function FoldablesList({ groups }: { groups: FoldableGroup[] }) {
  return groups.map(({ brand, devices }) => (
    <CatalogGroupBox key={brand} title={brand}>
      {devices.map((device) => (
        <div key={device.label} className="mb-2 break-inside-avoid last:mb-0">
          <div>
            <span className="font-medium">{device.label}</span>{" "}
            <span className="text-sm text-gray-600">{foldableFormNames[device.form]}</span>
          </div>
          <div className="pl-3">
            {device.panels.map((panel) => (
              <CatalogEntryLink key={panel.state} entry={toPanelEntry(device, panel)} displayLabel={panel.state} />
            ))}
          </div>
        </div>
      ))}
    </CatalogGroupBox>
  ))
}
