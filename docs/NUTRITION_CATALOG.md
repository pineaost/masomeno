# Catálogo nutricional

## Auditoría de las 31 referencias iniciales

Los identificadores, las preparaciones y los valores de la columna correspondiente se contrastaron con SR Legacy 2018-04. Se usaron los nutrientes USDA 1008, 1003, 1005 y 1004. Se verificaron las equivalencias de huevo duro grande (50 g), banana mediana (118 g) y cucharada de aceite (13,5 g). El arroz integral cocido y la manzana con piel tenían descripciones abreviadas. Se completaron ambas y los valores se conservaron. Los ñoquis cocidos se verificaron en CREA. [USDA FoodData Central](https://fdc.nal.usda.gov/download-datasets/) · [CREA 006591](https://www.alimentinutrizione.it/tabelle-nutrizionali/006591)

| Referencia MASOMENO | Fuente | kcal/100 g | Proteínas (g) | Carbohidratos (g) | Grasas (g) |
| --- | --- | ---: | ---: | ---: | ---: |
| `tomato-raw` | 170457 | 18 | 0.88 | 3.89 | 0.2 |
| `onion-raw` | 170000 | 40 | 1.1 | 9.34 | 0.1 |
| `carrot-raw` | 170393 | 41 | 0.93 | 9.58 | 0.24 |
| `spinach-raw` | 168462 | 23 | 2.86 | 3.63 | 0.39 |
| `lettuce-raw` | 169249 | 15 | 1.36 | 2.87 | 0.15 |
| `red-pepper-raw` | 170108 | 26 | 0.99 | 6.03 | 0.3 |
| `broccoli-raw` | 170379 | 34 | 2.82 | 6.64 | 0.37 |
| `zucchini-raw` | 169291 | 17 | 1.21 | 3.11 | 0.32 |
| `egg-cooked` | 173424 | 155 | 12.58 | 1.12 | 10.61 |
| `chicken-breast-cooked` | 171477 | 165 | 31.02 | 0 | 3.57 |
| `lean-beef-cooked` | 169472 | 158 | 29.81 | 0 | 3.37 |
| `tuna-prepared` | 171986 | 116 | 25.51 | 0 | 0.82 |
| `cod-cooked` | 171956 | 105 | 22.83 | 0 | 0.86 |
| `tofu-raw` | 172475 | 144 | 17.27 | 2.78 | 8.72 |
| `yogurt-prepared` | 171284 | 61 | 3.47 | 4.66 | 3.25 |
| `potato-cooked` | 170438 | 87 | 1.87 | 20.13 | 0.1 |
| `sweet-potato-cooked` | 168483 | 90 | 2.01 | 20.71 | 0.15 |
| `white-rice-cooked` | 169757 | 130 | 2.69 | 28.17 | 0.28 |
| `brown-rice-cooked` | 169704 | 123 | 2.74 | 25.58 | 0.97 |
| `oats-raw` | 173904 | 379 | 13.15 | 67.7 | 6.52 |
| `wheat-pasta-cooked` | 168928 | 158 | 5.8 | 30.86 | 0.93 |
| `whole-wheat-bread-prepared` | 172688 | 252 | 12.45 | 42.71 | 3.5 |
| `lentils-cooked` | 172421 | 116 | 9.02 | 20.13 | 0.38 |
| `chickpeas-cooked` | 173757 | 164 | 8.86 | 27.42 | 2.59 |
| `black-beans-cooked` | 173735 | 132 | 8.86 | 23.71 | 0.54 |
| `banana-raw` | 173944 | 89 | 1.09 | 22.84 | 0.33 |
| `apple-raw` | 171688 | 52 | 0.26 | 13.81 | 0.17 |
| `orange-raw` | 169097 | 47 | 0.94 | 11.75 | 0.12 |
| `olive-oil-prepared` | 171413 | 884 | 0 | 0 | 100 |
| `walnuts-raw` | 170187 | 654 | 15.23 | 13.71 | 65.21 |
| `potato-gnocchi-cooked` | CREA 006591 | 147 | 3,5 | — | 0,2 |

## Criterios de cálculo

- Cada ingrediente guarda el alimento de la heladera y, para calcular, una referencia nutricional concreta con su peso comestible en el estado indicado. Por ejemplo, 80 g de arroz blanco seco y 200 g de arroz blanco cocido representan dos pesos medidos distintos. El agua ya está contemplada en la densidad energética de cada referencia.
- Registrar el aceite agregado como ingrediente cuando la referencia de cocción no lo incluye. Si un preparado ya contiene aceite, su referencia cubre esa parte. Las porciones base se escalan proporcionalmente. Las cantidades cumplen una función orientativa y la heladera sigue usando disponibilidad sin inventario.
- `verified` significa que se contrastó la referencia con la fuente. `is_estimate` identifica estimaciones de encuestas o promedios comerciales. El Registro muestra el tipo, la unidad y la fuente. Los promedios de comida comprada sirven para el tipo y tamaño indicados. Con datos del local o del envase se puede usar la estimación manual. La app lee el catálogo en Supabase.
- Los carbohidratos de SR Legacy y FNDDS siguen la definición de USDA. En las etiquetas se conserva la cifra declarada. CREA informa 34 g de carbohidratos disponibles en los ñoquis y CoFID 57,5 g en equivalentes de monosacáridos en la base de pizza. En esos dos casos el campo comparable queda vacío. Pelati deja grasa sin valor puntual porque la etiqueta solo informa menos de 0,5 g.

## Fuentes de la ampliación

- Los valores USDA se extrajeron de SR Legacy 2018-04 y FNDDS 2021–2023. El SQL guarda el identificador exacto, estado, valor por 100 g y peso de la medida cuando existe. Las dos pizzas de masa fina usan porciones de una pizza grande de 33–38 cm. Hamburguesas medianas de comida rápida con y sin queso y piezas de sushi diferenciadas usan el peso de su registro FNDDS. La hamburguesa casera se calcula por componentes. [USDA FoodData Central](https://fdc.nal.usda.gov/download-datasets/)
- Se contrastaron las fichas de merluza argentina Vepez, tomate Mutti Pelati y queso cremoso Ricrem, y las etiquetas de tapa individual La Salteña y milanesa original Granja del Sol. Las etiquetas por porción se escalaron a 100 g. La base cruda de pizza usa el promedio de CoFID 2021, código 11-1016. [Vepez](https://vepez.com.ar/productos/merluza/) · [Mutti](https://mutti-parma.com/en/products/peeled-tomatoes/) · [Ricrem](https://www.ricrem.com.ar/es/products/cremoso) · [La Salteña](https://www.molinos.com.ar/wp-content/uploads/2024/12/tabla_pascualina_individual_hojaldre.webp) · [Granja del Sol](https://www.molinos.com.ar/wp-content/uploads/2026/03/Tabla-Granja-del-Sol-Milanesa-de-Soja-Original-new.webp) · [CoFID](https://www.gov.uk/government/publications/composition-of-foods-integrated-dataset-cofid)
- El cabutiá crudo y hervido usa fichas de la TBCA. Para horno se ofrece una estimación señalizada basada en zapallo Hubbard horneado sin aceite. La taza de 205 g corresponde a esa referencia comparable. El maki fino sigue pendiente y admite carga libre. [TBCA crudo](https://www.tbca.net.br/base-dados-en/int_food_composition.php?cod_produto=BRC0002B) · [TBCA hervido](https://www.tbca.net.br/base-dados-en/int_food_composition.php?cod_produto=BRC0059B) · [USDA Hubbard al horno](https://fdc.nal.usda.gov/food-details/168476/nutrients)
- Un bife cocido equivale a 119 g y una taza de arroz blanco cocido a 158 g según sus medidas USDA. El bife a la parrilla sirve de aproximación para la plancha sin aceite. La banana chica, mediana y grande usa 101, 118 y 136 g. Las medidas se pueden fraccionar o reemplazar por gramos. [Bife](https://fdc.nal.usda.gov/food-details/170239/nutrients) · [Arroz](https://fdc.nal.usda.gov/food-details/169757/nutrients) · [Banana](https://fdc.nal.usda.gov/food-details/173944/nutrients)

- La primera tanda agregó zapallito redondo crudo, jamón en fetas, nalga cruda, papa y batata crudas. La grasa del zapallito queda sin cuantificar. La pechuga se calcula con la referencia de carne cocida sin piel y una pieza orientativa de 86 g, equivalente a media pechuga deshuesada. Las tortillas usan tamaños genéricos de trigo o maíz. [ARGENFOODS 117](https://www.argenfood.unlu.edu.ar/Tablas/Codigo/117.htm) · [USDA pechuga](https://fdc.nal.usda.gov/food-details/171477/nutrients) · [USDA FoodData Central](https://fdc.nal.usda.gov/download-datasets/)

## Medidas para el registro cotidiano

- Una almendra equivale a 1,2 g y una nuez entera sin cáscara a 4,05 g. El puñado orientativo se aproxima a una onza de 28,35 g. [USDA almendras](https://fdc.nal.usda.gov/food-details/170567/nutrients) · [USDA nueces](https://fdc.nal.usda.gov/food-details/170187/nutrients)
- El bife mediano de la app corresponde a los 180 g cocidos de la receta base. El bife de la fuente pesa 119 g y sigue disponible. La porción de lentejas de la app corresponde a media taza cocida, 99 g. [USDA bife](https://fdc.nal.usda.gov/food-details/170239/nutrients) · [USDA lentejas](https://fdc.nal.usda.gov/food-details/172421/nutrients)

## Galletitas y facturas

Las diez fichas son estimaciones genéricas. Las unidades y porciones orientan el registro. Las fracciones de paquete usan el peso neto que se ingresa y se guardan en gramos.

| Alimento | g por unidad aprox. | g por porción | kcal por 100 g |
| --- | ---: | ---: | ---: |
| Galletitas de agua | 5 | 30 | 411 |
| Dulces simples | 4,33 | 26 | 423 |
| Rellenas | 25 | — | 458 |
| Bañadas en chocolate | 23 | — | 489 |
| Con chips | 11,5 | 23 | 450 |
| Medialuna de manteca | 40 | — | 376 |
| Medialuna de grasa | 30 | — | 395 |
| Factura simple chica | 35 | — | 395 |
| Factura con crema pastelera | 45 | — | 339 |
| Factura con dulce de leche | 70 | — | 339 |

- La composición y las porciones se basan en SARA 2, etiquetas argentinas y tamaños del Atlas UBA. Sablé París aporta la referencia de manteca. [SARA 2, tabla 3.A](https://iah.msal.gov.ar/doc/720.pdf) · [Atlas UBA 2024](https://www.scribd.com/document/767567158/Atlas-Fotografico-de-Alimentos-2da-Edicion-2024) · [Porciones Arcor](https://www.arcor.com/ar/alimentacion-productos-momentos/desayuno) · [Galletitas simples y rellenas](https://www.arcor.com/ar/alimentacion-productos-momentos/merienda) · [Bañadas](https://www.arcor.com/ar/alimentacion-productos-momentos/postre) · [Chips](https://www.arcor.com/es/alimentacion-productos-momentos/merienda) · [Sablé París](https://www.sableparis.com/comercio-exterior.php)
- La medialuna de grasa toma la composición comparable de facturas simples. Crema pastelera y dulce de leche usan el promedio SARA 2 para facturas rellenas con tamaños orientativos distintos. Los 45 g de la factura con crema se basan en el formato congelado Cremachel 835. El rango del pliego porteño orienta el tamaño de la factura simple chica. [Catálogo Cremachel](https://cremachel.com.ar/wp-content/uploads/2025/07/Cremachel-Catalogo14-07.pdf) · [Pliego GCBA 224/2023](https://documentosboletinoficial.buenosaires.gob.ar/publico/PE-RES-MDHYHGC-SECISYAI-224-23-ANX-2.pdf)

## Composición y registro

`recipe_ingredients` conserva el alimento genérico y admite referencia, gramos, posición y opcionalidad. `recipe_ingredient_alternatives` define sustitutos con referencia y peso propios. El Recetario deriva la energía y los macronutrientes conocidos de los ingredientes de la composición base. Un nutriente sin valor específico se muestra con un guion. Cambiar porciones, opciones y acompañamientos recalcula el consumo antes de guardarlo. Las cuatro intensidades siguen siendo orientativas.

`masomeno_save_preparations` guarda una o más preparaciones bajo la comida de la cuenta y reutiliza el cálculo del diario. Cada preparación conserva nombre, porciones, cantidades, fuente, nutrientes y calorías al momento del registro. Una entrada de Biblioteca también conserva la medida y su equivalencia cuando se guarda con otras preparaciones. Las partes reutilizan los pesos y referencias de las posiciones seleccionadas de la receta original. El editor ajusta porciones o retira preparaciones usando la composición y las densidades guardadas. Los cambios en el catálogo dejan intacto el historial.

La heladera prioriza recetas con los ingredientes base o sus sustitutos disponibles y conserva visible la lista completa. Si queda una opción sin marcar, la falta sigue sin confirmar. El campo `matched_food_id` deja preparada la asociación futura de ingredientes personales sin asignar nutrición al texto ingresado. [Familias candidatas](RECIPE_CANDIDATES.md)

## Ampliación de alimentos cotidianos

El catálogo local pasó de 77 a **221 alimentos** y de 100 a **301 referencias**. Hay 241 referencias verificadas, 59 estimadas y una pendiente. La ampliación agrega verduras, frutas, frutos secos, semillas, cortes de carne, pollo, cerdo, pescados, mariscos, huevos, lácteos, pastas, legumbres, panificados, desayunos, bebidas y condimentos.

- La auditoría separó carnes, pescados, huevos y lácteos de la categoría mixta. Papa y batata pasaron a verduras, las aceitunas a conservas y los aceites a condimentos. Manzana, lechuga y avena usan nombres cotidianos. Se conservaron las diez galletitas y facturas anteriores y todos los identificadores y valores históricos.
- `foods` aporta nombres y sinónimos en ES, EN e IT y mantiene el identificador que usa Mi heladera. `browse_parent` agrupa las variantes que conviene plegar en Biblioteca. Tomate común, bife genérico y nuez de nogal aparecen primero en las búsquedas generales. Cada corte, variedad y estado conserva su referencia `food_references`. Los nombres específicos abren directamente la variante pertinente.
- El bife genérico a la parrilla usa 189 kcal por 100 g de ARGENFOODS. Las medidas chica, mediana y grande equivalen aproximadamente a 120, 160 y 240 g comestibles cocidos del USDA. El bife de chorizo conserva sus propias medidas. Para pollo se indica si el peso incluye piel y se usan cantidades comestibles sin hueso. [ARGENFOODS 227](https://www.argenfood.unlu.edu.ar/Tablas/Codigo/227.htm) · [USDA FNDDS 2705824](https://fdc.nal.usda.gov/food-details/2705824/nutrients)
- Tomate cherry tiene composición propia y una taza de 149 g. Las frutas y verduras admiten unidades o tazas donde la fuente las respalda. Los pesos secos y cocidos se distinguen en cereales, legumbres y pastas. Para sumar manteca, aceite, azúcar u otros agregados se pueden combinar alimentos en el registro. [Tomate cherry, composición](https://www.nutridatabaze.cz/en/food/?id=646) · [Taza USDA](https://fdc.nal.usda.gov/food-details/170457/nutrients) · [USDA FoodData Central](https://fdc.nal.usda.gov/download-datasets/)
- Las referencias estimadas explicitan el promedio, el corte comparable o el producto de etiqueta. Asado y matambre a la parrilla usan el promedio del grupo de cortes grasos. Lenguado usa la referencia de peces planos mixtos. Langostino argentino y camarones mixtos tienen referencias separadas. El mate cebado y el mate cocido tienen composiciones distintas. [SARA 2](https://iah.msal.gov.ar/doc/720.pdf) · [Langostino argentino](https://www.cabovirgenes.es/wp-content/uploads/3.5-TS-Argentine-Shrimp-Tails-Peeled-And-Deveined-Tail-On-EAN-en.pdf) · [UNNE](https://repositorio.unne.edu.ar/bitstream/handle/123456789/27895/RIUNNE_FACENA_CL_Maiocchi_MG.pdf?isAllowed=y&sequence=1)
- El Recetario incorpora tostadas con palta y con queso como preparaciones con ingredientes del catálogo. La etiqueta de sorrentinos corresponde a pasta fresca de jamón y queso y queda pendiente una referencia por peso hervido. El maki fino sigue pendiente y admite carga libre. Cuando una unidad comercial carece de equivalencia fiable, se ofrece el peso en gramos. [Etiqueta de sorrentinos](https://www.lasaltena.com.ar/productos/sorrentinos-jamon-y-queso/)

## Preparaciones y comidas compradas

- La Etapa B elevó el catálogo local a **222 alimentos y 306 referencias**. Agregó papa al horno con piel (173 g por unidad), jugo de limón (15,25 g por cucharada) y tres referencias de empanadas. [Papa USDA](https://fdc.nal.usda.gov/food-details/170093/nutrients) · [Limón USDA](https://fdc.nal.usda.gov/food-details/167747/nutrients)
- Las empanadas de carne y pollo usan unidades grandes de 130 g del USDA. Jamón y queso usa un ejemplo argentino de 80 g. Las tres se muestran como aproximaciones. La ficha permite ajustar los gramos. Los tipos de sushi calculan por pieza según las referencias existentes. [Empanada de carne USDA](https://fdc.nal.usda.gov/food-details/2708711/nutrients) · [Empanada de pollo USDA](https://fdc.nal.usda.gov/food-details/2708713/nutrients) · [Etiqueta de jamón y queso](https://paladini.com/es/nuestros-alimentos/14-Panificados/producto/158-Empanada-Jamon-y-Queso)
- Brócoli, coliflor y alcaucil al vapor usan las referencias comparables de los vegetales hervidos, con el peso comestible cocido. Las instrucciones indican esa aproximación. En los ñoquis se completaron los carbohidratos disponibles y la medida de 130 g cocidos de CREA para registros futuros. [Brócoli USDA](https://fdc.nal.usda.gov/food-details/169967/nutrients) · [Ñoquis CREA](https://www.alimentinutrizione.it/tabelle-nutrizionali/006591)
- Las preparaciones usan pesos base editables y medidas de Biblioteca, como una taza de arroz blanco cocido de 158 g, media taza de lentejas de 99 g o una unidad de huevo. Cada parte toma solo sus posiciones y conserva sus opciones. Al guardar, cada preparación aporta sus cantidades y valores al historial de la comida. [Arroz USDA](https://fdc.nal.usda.gov/food-details/169757/nutrients) · [Lentejas USDA](https://fdc.nal.usda.gov/food-details/172421/nutrients)

## Revisión de porciones domésticas

Los gramos y mililitros ingresados usan la composición de la referencia elegida. Las medidas domésticas son aproximaciones. Para una medida abundante, se elige una cantidad defendible hacia la parte media-alta del rango correspondiente. El peso se muestra en el registro y los valores por 100 g se mantienen.

### Fideos de trigo con aceite y queso

La preparación original «Fideos con aceite» contiene 175 g de pasta cocida (276,50 kcal) y 7 g de aceite (61,88 kcal). Su total es 338,38 kcal. Por ejemplo, 7,5 g de queso rallado agregan 31,50 kcal y llevan esa composición a 369,88 kcal. Las referencias son 158 kcal por 100 g de pasta cocida, 371 por 100 g de pasta seca, 884 para el aceite y 420 para el queso. El registro pesa la pasta en el estado de la referencia elegida. Los 2,37 g cocidos por gramo seco que informa USDA para espagueti al dente ayudan a comparar tamaños de ración y varían con la cocción. La app calcula directamente con el peso cocido de esta receta. [Pasta cocida USDA](https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg20.pdf#page=196) · [Pasta seca USDA](https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg20.pdf#page=203) · [Rendimiento USDA](https://foodbuyingguide.fns.usda.gov/files/Reports/USDA_FBG_Section4_GrainsYieldTable.pdf#page=13) · [Aceite USDA](https://www.ars.usda.gov/ARSUserFiles/80400525/Data/SR/SR28/reports/sr28fg04.pdf#page=302) · [Queso USDA](https://www.ars.usda.gov/ARSUserFiles/80400525/Data/SR/SR28/reports/sr28fg01.pdf#page=219)

| Medida | Pasta cocida | Aceite | Queso | kcal |
| --- | ---: | ---: | ---: | ---: |
| Porción estándar con aceite | 175 g | 7 g | 0 g | 338,38 |
| Plato abundante con aceite | 315 g | 12,6 g | 0 g | 609,08 |
| Porción estándar con aceite y queso | 175 g | 7 g | 12,5 g | 390,88 |
| Plato abundante con aceite y queso | 315 g | 12,6 g | 22,5 g | 703,58 |

Los 175 g conservan la porción base y corresponden aproximadamente a 74 g secos con el rendimiento de ejemplo, cerca de los 80 g secos que usa CREA como referencia. El plato abundante usa 315 g cocidos, un valor algo por encima del punto medio del rango de 250–350 g. Con 10–15 g de aceite y 15–25 g de queso, los extremos combinados de ese ejemplo dan 546,40–790,60 kcal. La variante con queso se elige de forma explícita. Los gramos de cada ingrediente siguen siendo editables. [Ración de referencia CREA](https://sapermangiare.an.crea.gov.it/505/cereali-e-patate.html)

### Otras medidas revisadas

- **Biblioteca.** Los fideos de trigo cocidos ofrecen plato de 175 g (276,50 kcal), plato abundante de 315 g (497,70 kcal) y gramos. Los ñoquis conservan la porción publicada de 130 g cocidos (191,10 kcal) y ofrecen un plato de 200 g (294 kcal), como la cantidad de ñoquis de la receta con salsa. [Ñoquis CREA](https://www.alimentinutrizione.it/tabelle-nutrizionali/006591)
- **Legumbres.** Lentejas y garbanzos cocidos ofrecen un plato de 150 g (174 y 246 kcal, respectivamente). La medida de 99 g de lentejas sigue disponible y las preparaciones simples del Recetario conservan las cantidades de media taza. [Legumbres CREA](https://sapermangiare.an.crea.gov.it/509/legumi.html)
- **Condimentos.** El aceite de oliva ofrece una cucharadita de 4,5 g (39,78 kcal), junto a la cucharada de 13,5 g (119,34 kcal). La cucharada de queso rallado sigue siendo de 5 g (21 kcal). Manteca, frutos secos, salsas y aderezos conservan sus medidas y se computan según su composición. [Aceite USDA](https://www.ars.usda.gov/ARSUserFiles/80400525/Data/SR/SR28/reports/sr28fg04.pdf#page=302) · [Queso USDA](https://www.ars.usda.gov/ARSUserFiles/80400525/Data/SR/SR28/reports/sr28fg01.pdf#page=219)
- **Distintas cantidades para distintos platos.** El plato de arroz de Biblioteca equivale a 200 g cocidos, mientras que la preparación de arroz blanco usa una taza de 158 g. Los cortes de carne usan peso comestible y las tartas dividen los ingredientes de la preparación entre las porciones declaradas. Se muestran los pesos en el editor para distinguir estas cantidades. Las referencias de pasta rellena, carnes, tartas y preparaciones con salsa se conservaron al comprobar qué estado, ingredientes y tamaño usa cada una.

Al repetir o editar una comida archivada, las cantidades, la composición y los valores por 100 g salen de su instantánea. Los componentes antiguos guardados antes de ese formato conservan su equivalencia y sus calorías originales.
