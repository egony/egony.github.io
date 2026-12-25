# Zigbee координатор ZigStar V4LAN

[Egony](https://t.me/Egony)

По сути ZigStаr - это [тот же стик V4](Zigbee-stick-V4-02-02.md) (координатор сети Zigbee на чипе cc2652p). Функционально они одинаковы. Различия только в способе подключения - стик подключается по USB, а ZigStar - по сети Ethernet, что дает возможность использовать его хоть на другом конце Земли.

![09\_ZigStar\_01.jpg](https://raw.githubusercontent.com/egony/egony.github.io/refs/heads/master/Devices/ZigStar/images/09_ZigStar_01.jpg)

Я переработал схему и плату популярного проекта [ZigStar](https://zig-star.com/projects/zigbee-gw-lan/) - убрал ненужное, добавил удобное - все манипуляции по прошивке моего варианта ZigStar V4LAN делаются безо всяких кнопок и джамперов. Теперь это только сетевой (LAN) координатор, работа по USB невозможна (не вижу смысла).

## Конфигурация ZIGBEE2MQTT

Информация про конфигурирование координатора в Zigbee2MQTT изложена в [документации](https://www.zigbee2mqtt.io/guide/configuration/adapter-settings.html#basic-configuration). Если коротко, нужно в файле `configuration.yaml` прописать следующее:

```yaml
serial:
    port: tcp://192.266.3.210:6638 # <--- заменить IP адрес на свой
    adapter: zstack
```

Если нужно поменять мощность передатчика или отключить светодиоды - это здесь:

```yaml
advanced:
    transmit_power: 5
    disable_led: false
```

> Примечание: в Home Assistant конфиг аддона Zigbee2MQTT находится тут:  
> `/homeassistant/zigbee2mqtt/configuration.yaml`

**Смена типа адаптера (запуск координатора с другим чипом)**

Если вы имеете живую сеть и планируете перейти с одного типа адаптера на другой (речь об адаптерах Zigbee2MQTT - например с zstack на ember), скорее всего вам придется заново провести сопряжение всех Zigbee устройств - бэкапы разных адаптеров несовместимы между собой.

То есть, физическая замена координатора в пределах одного типа адаптера условно не вызовет проблем (для zstack это координаторы на чипах cc2652, cc2538, cc2531, для ember - на чипах efr32mg21, efr32mg24). А вот поменять координатор, например с cc2652 на efr32mg24 безболезненно не получится - у них разные типы адаптеров в Zigbee2MQTT.

Существуют два костыльных метода переноса сети между адаптерами. Оба они не гарантируют ничего и не факт, что будут применимы завтра. Но если хочется заморочиться - вот [раз](https://github.com/Koenkk/zigbee2mqtt/discussions/26716), вот [два](https://dongle.sonoff.tech/guide/dongle-m/zigbee_coordinator_migration/) :)

## Прошивка ESP

В ZigStar используются два микроконтроллера - один работает с сетью Zigbee, а второй (на чипе ESP32) служит для обмена между первым контроллером и сетью Ethernet (плюс выполняет некоторые сервисные функции).

Есть две прошивки для ESP - оригинальная [ZigStarGW-FW](https://github.com/Zud71/ZigStarGW-FW-RUS) (точнее, ее русский форк), и более продвинутая - прошивка [XZG.](https://github.com/xyzroe/XZG)

Я шью в свои ZigStar V4LAN русский форк первой по понятным причинам.

> Внимание! Не включайте MQTT в веб-интерфейсе прошивки ZigStarGW-FW! Толку от него ноль, а глюки практически гарантированы.

Обе прошивки можно обновить через Web-интерфейс, за исключением случаев смены прошивки [ZigStarGW-FW](https://github.com/Zud71/ZigStarGW-FW-RUS) на [XZG](https://github.com/xyzroe/XZG) и наоборот.

> Внимание! Смена прошивки [ZigStarGW-FW](https://github.com/Zud71/ZigStarGW-FW-RUS) на [XZG](https://github.com/xyzroe/XZG) и наоборот осуществляется только по кабелю!!! Если обновить одно на другое по воздуху, поведение устройства может стать непредсказуемым.

Если хочется сменить прошивку по кабелю, комплект софта и прошивки [в этом архиве](https://github.com/egony/egony.github.io/blob/master/Devices/ZigStar/firmware/ESP32/ZigStar_Firmware.zip). Также этот архив может пригодиться для восстановления прошивки ESP.

В устройстве используется UART чип CH340C. Для прошивки по кабелю или снятия логов вам могут понадобиться драйвера на этот чип. В нормальных системах они уже есть. На всякий случай драйвера для Windows [лежат тут](https://github.com/egony/egony.github.io/tree/master/Devices/Misc/drivers).

## Прошивка Zigbee

В координаторе ZigStar V4LAN для сети Zigbee используется модуль [RF-Star](https://github.com/egony/cc2652p_cc1352p_RF-STAR/wiki) с чипом cc2652p.

Также в ZigStar V4LAN может быть установлен модуль RF-Star с чипом cc2652p7. Я пока не делаю координаторов с чипом P7, т.к. прошивка для него сыровата, да и смысла особого в чипе нет.

**Прошивки**

Для обновления следует использовать или мои [прошивки](https://github.com/egony/cc2652p_cc1352p_RF-STAR/tree/main/firmware/coordinator), или прошивки [JetHome](https://github.com/jethome-ru/zigbee-firmware/tree/master/ti/coordinator/cc2652), или прошивки \_launchpad\_ [Koenkk](https://github.com/Koenkk/Z-Stack-firmware/releases).

Рекомендую использовать мои прошивки - они актуальные, не смотрите на дату выхода. Как только будет смысл переходить на новые - я их выложу. Но это не догма, конечно - в ряде специфических случаев имеет смысл обновляться c гитхаба [Koenkk](https://github.com/Koenkk/Z-Stack-firmware/releases).

**Прошивка с помощью ZigStarGW-MT**

Если в ESP модуль залита оригинальная прошивка [ZigStarGW-FW,](https://github.com/Zud71/ZigStarGW-FW-RUS) перепрошивка Zigbee модуля (и очистка nvram) производится с помощью утилиты [ZigStarGW-MT](https://github.com/xyzroe/ZigStarGW-MT).

![ZigStarGW\_MT.PNG](https://raw.githubusercontent.com/egony/egony.github.io/refs/heads/master/Devices/ZigStar/images/ZigStarGW_MT.PNG)

Все достаточно просто - вводите сверху IP адрес вашего ZigStar, выбираете файл прошивки, устанавливаете галочки (именно так, как на скриншоте!!!) и нажимаете Start.

После успешного окончания прошивки следует стереть NVRAM координатора, нажав кнопку Erase и дождавшись успешного окончания.

**Прошивка через Web-интерфейс**

Прошивка модуля Zigbee через Web-интерфейс возможна только если в ESP модуль залита прошивка [XZG](https://github.com/xyzroe/XZG).

**Прошивка в Zigbee роутер**

ZigStar V4LAN можно перепрошить из координатора в Zigbee роутер для расширения покрытия сети. Прошивки роутера следует брать у [Koenkk](https://github.com/Koenkk/Z-Stack-firmware/releases), так же обращая внимание на зависимость от модуля. Краткое описание прошивок роутера [тут](https://github.com/Koenkk/Z-Stack-firmware/tree/master/router/Z-Stack_3.x.0) (если коротко - для сопряжения с новой сетью нужно снова перепрошить устройство).

Использование ZigStar V4LAN в качестве роутера так же экономически бессмысленно, как и в качестве USB стика :)

## Важная информация

**Питание устройства**

Питание устройства (5V) осуществляется через USB Type-C. Источник питания должен обеспечивать ток не менее 1А.

Кабель питания должен быть не раздолбаным и обеспечивать надежный контакт.

**Сеть Ethernet**

По умолчанию включен DHCP. Фиксированный ip адрес можно прописать в web-интерфейсе устройства (но это моветон - нормальные люди фиксируют ip адрес на маршрутизаторе).

**Power over Ethernet (PoE)**

Как и оригинальный ZigStar, V4LAN не умеет сам забирать питание из Ethernet - далеко не всем нужен PoE, поэтому незачем удорожать устройство.

Если есть потребность запитать ZigStar V4LAN от PoE, у меня есть сплитеры, которые разделяют PoE на Ethernet и питание 5V через разъем USB Type-C:

![PoE\_Splitter.jpg](https://raw.githubusercontent.com/egony/egony.github.io/refs/heads/master/Devices/ZigStar/images/PoE_Splitter.jpg)

**Помехи на частоте 2.4ГГц**

Сеть Zigbee работает на тех же частотах, что и WiFi, Bluetooth и [USB3](https://t.me/zigbeer/323192). Также на частотах 2.4ГГц могут быть помехи от радаров и микроволновок.

Необходимо устанавливать устройство подальше от источников помех.

Также следует разносить каналы WiFi и Zigbee, исходя из этой схемы:

![Zigbee\_WiFi\_Channels.jpg](https://raw.githubusercontent.com/egony/egony.github.io/refs/heads/master/Devices/Stick_V4/images/Zigbee_WiFi_Channels.jpg)

**Антенна**

Если поставить антенну с бОльшим усилением, она усилит не только сигнал, но и помехи.

**Сети Zigbee рядом**

Следует использовать уникальный PANID - идентификатор сети Zigbee для каждой сети. Если при старте координатор унюхает в эфире PANID сети, которую он сам хочет поднять - он не сможет стартовать. Кстати, из-за помех координатор тоже может не стартовать.

**Долгий отклик на команды**

И это может быть из-за помех. Но иногда в этом виноваты глючные (или внезапно заглючившие) роутеры сети Zigbee.

**Link quality**

Такие же попугаи, как и карта сети - лубок. Даже если LQI ноль, девайс может успешно работать. А другой и при 40 - не очень. И нюанс - попугаев на координаторах с EFR32 больше. Но это значит, что их считают иначе, а не что они жирнее.

## Как приобрести

Приобрести это и [другие устройства](Hardware-for-sale-02-01.md), которые я произвожу, можно на [Avito](https://www.avito.ru/all?q=%D0%BF%D1%80%D0%BE%D1%84%D0%B8%D0%BB%D1%8C+Egony) (Egony) или обратившись [напрямую](http://t.me/Egony) ко мне.

Перед приобретением обязательно ознакомьтесь с [нюансами приобретения и важной информацией](How-To-Buy-04-04.md).

![V6V4POE\_03.jpg](https://raw.githubusercontent.com/egony/egony.github.io/refs/heads/master/Devices/V6LAN/images/V6V4POE_03.jpg)
