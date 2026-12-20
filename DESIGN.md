# Linea studio

The studio helps people check whether a shelving layout fits a room, compare finishes and export an estimate before asking a maker for a quote. Keep the furniture central. Dimensions, the front layout and the price should be readable while the preview is being adjusted.

| Reference | Applied | Left out |
| --- | --- | --- |
| [USM Haller configurator](https://www.usm.com/en/how-to-buy/configurator) | Technical dimensions next to the object; separate camera actions from product settings; a pale uninterrupted viewport. The consent overlay partly covered both captures. | Trade-specific hardware controls and checkout. |
| [Pickawood shelving configurator](https://www.pickawood.com/en/configurator/conf2) | Put measurements before materials and show the total independently from the furniture. The desktop workspace and mobile product picker establish the hierarchy. | Product selector, sales banners, cart and countdowns. |
| [Tylko](https://tylko.com/), [IKEA planners](https://www.ikea.com/us/en/planners/), [Stringify](https://www.stringify.se/) | The first two returned an access block in Chromium; Stringify could not resolve. No interface decisions are attributed to them. | — |

Use the language of a furniture sample book: linen paper (`#f7f5ef`), a muted sage stage (`#e4e6dc`), dark olive ink (`#292d24`), graphite text (`#545c4e`) and measured rules (`#c9cabe`). Keep the local Manrope face for labels and use Georgia for the model name. Controls use 14 px labels, 44 px hit areas, shallow corners and an obvious focus outline. Use 4/8/12/16/24/32 px spacing and flat, ruled sections; elevation is reserved for notifications. Finish swatches have visible names and a selected state. Preview and parameters sit side by side above 880 px; on narrower screens preview comes first, then controls and specification. Animation occurs only when rotation is requested. The no-WebGL state shows the same design as a front elevation and keeps estimates, editing, saving and export available.
