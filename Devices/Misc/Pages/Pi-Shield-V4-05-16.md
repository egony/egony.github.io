# Координатор V4 (cc2652p) для одноплатных компьютеров

[Egony](https://t.me/Egony)

Шилд (Pi Hat) V4 - это [координатор V4](Zigbee-stick-V4-02-02.md) для Raspberry Pi и прочих одноплатных компьютеров. Его можно установить внутрь корпуса одноплатника и снаружи будет только антенна. Как и стик V4, шилд является [рекомендованным](https://www.zigbee2mqtt.io/guide/adapters/zstack.html) устройством для Zigbee2MQTT. Работает и c ZHA.

![01\_Pi\_Shield\_05.jpg](https://raw.githubusercontent.com/egony/egony.github.io/refs/heads/master/Devices/PiShield/images/01_Pi_Shield_05.jpg)

## Установка и конфигурация

Помните, что устройство боится статического электричества и переплюсовки! Устанавливать аккуратно! Контакты не трогать!

Шилд устанавливается на край гребенки GPIO (для Raspbery Pi это пины 1-10).

Аккуратно с разъемом антенны! При отсоединении кабеля разъем может оторваться от платы, если прилагать усилия \[и/или выбрать неудачный угол\].

**Конфигурация операционной системы**

Существует множество одноплатных компьютеров, совместимых по гребенке с Raspberry Pi. Операционные системы постоянно совершенствуются. Я не могу следить за всеми и давать конкретные инструкции. Но то, что сам проверял, и то, что писали пользователи, собрал в [этом файле](https://github.com/egony/MODKAM-STICK-V3/blob/master/files/readme_pi_shield.txt).

**Адаптер для подключения к USB**

Настройка шилда - задача для героев :) Но можно превратить шилд в обычный USB стик с помощью адаптера:

![Test\_Board.jpg](https://raw.githubusercontent.com/egony/egony.github.io/refs/heads/master/Devices/Misc/images/Test_Board.jpg)

**Конфигурация ZIGBEE2MQTT**

Информация про конфигурирование Zigbee2MQTT изложена в документации. Если коротко, нужно в файле configuration.yaml прописать две строчки:

```yaml
serial:
    port: /dev/ttyAMA0 # <- скорректировать на то, что у вас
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

## Варианты шилдов и прошивка

Существуют две модификации шилда V4, различающиеся типами используемых Zigbee модулей. В работе нет никакой разницы, что за модуль установлен - функционально шилды одинаковые.

![Pi\_Shield\_03.jpg](https://raw.githubusercontent.com/egony/egony.github.io/refs/heads/master/Devices/PiShield/images/Pi_Shield_03.jpg)

**Прошивка**

Единственный случай, когда необходимо учитывать тип модуля - это обновление прошивки. Для устройств на модулях [RF-Star](https://github.com/egony/cc2652p_cc1352p_RF-STAR/wiki) следует использовать мои [прошивки](https://github.com/egony/cc2652p_cc1352p_RF-STAR/tree/main/firmware/coordinator), или прошивки [JetHome](https://github.com/jethome-ru/zigbee-firmware/tree/master/ti/coordinator/cc2652), или прошивки \_launchpad\_ [Koenkk](https://github.com/Koenkk/Z-Stack-firmware/releases). Для устройств на модулях [EBYTE E72](https://github.com/egony/cc2652p_E72-2G4M20S1E/wiki) используйте мои [прошивки](https://github.com/egony/cc2652p_E72-2G4M20S1E/tree/master/firmware/coordinator), или прошивки [Koenkk](https://github.com/Koenkk/Z-Stack-firmware/releases), содержащие в названии \_other\_.

Рекомендую использовать мои прошивки - они актуальные, не смотрите на дату выхода. Как только будет смысл переходить на новые - я их выложу. Но это не догма, конечно - в ряде специфических случаев имеет смысл обновляться c гитхаба [Koenkk](https://github.com/Koenkk/Z-Stack-firmware/releases).

Для перепрошивки шилда воспользуйтесь моей [инструкцией](https://github.com/egony/cc2652p_E72-2G4M20S1E/wiki/Flashing).

Возможна также перепрошивка стика (и очистка nvram) с помощью [ZigStarGW-MT](https://github.com/xyzroe/ZigStarGW-MT).

**Прошивка в Zigbee роутер**

Шилд можно перепрошить из координатора в Zigbee роутер для расширения покрытия сети. Прошивки роутера следует брать у [Koenkk](https://github.com/Koenkk/Z-Stack-firmware/releases), так же обращая внимание на зависимость от модуля. Краткое описание прошивок роутера [тут](https://github.com/Koenkk/Z-Stack-firmware/tree/master/router/Z-Stack_3.x.0) (если коротко - для сопряжения с новой сетью нужно снова перепрошить устройство).

## Важная информация

**Помехи на частоте 2.4ГГц**

Сеть Zigbee работает на тех же частотах, что и WiFi, Bluetooth и [USB3](https://t.me/zigbeer/323192). Также на частотах 2.4ГГц могут быть помехи от радаров и микроволновок.

Следует разносить каналы WiFi и Zigbee, исходя из этой схемы:

![Zigbee\_WiFi\_Channels.jpg](https://raw.githubusercontent.com/egony/egony.github.io/refs/heads/master/Devices/Stick_V4/images/Zigbee_WiFi_Channels.jpg)

**Антенна**

Если поставить антенну с бОльшим усилением, она усилит не только сигнал, но и помехи.

**Сети Zigbee рядом**

Следует использовать уникальный PANID - идентификатор сети Zigbee для каждой сети. Если при старте координатор унюхает в эфире PANID сети, которую он сам хочет поднять - он не сможет стартовать. Кстати, из-за помех координатор тоже может не стартовать.

**Долгий отклик на команды**

И это может быть из-за помех. Но иногда в этом виноваты глючные (или внезапно заглючившие) роутеры сети Zigbee.

**Link quality**

Такие же попугаи, как и карта сети - лубок. Даже если LQI ноль, девайс может успешно работать. А другой и при 40 - не очень. И нюанс - попугаев на стиках с EFR32 больше. Но это значит, что их считают иначе, а не что они жирнее.

## Как приобрести

Приобрести это и [другие устройства](Hardware-for-sale-02-01.md), которые я произвожу, можно на [Avito](https://www.avito.ru/all?q=%D0%BF%D1%80%D0%BE%D1%84%D0%B8%D0%BB%D1%8C+Egony) (Egony) или обратившись [напрямую](http://t.me/Egony) ко мне.

Перед приобретением обязательно ознакомьтесь с [нюансами приобретения и важной информацией](How-To-Buy-04-04.md).

![Pi\_Shield\_2652\_E72\_rev2.0\_.jpg](https://raw.githubusercontent.com/egony/egony.github.io/refs/heads/master/Devices/PiShield/images/Pi_Shield_2652_E72_rev2.0_.jpg)

![01\_shield\_v4\_SMA.jpg](https://raw.githubusercontent.com/egony/egony.github.io/refs/heads/master/Devices/PiShield/images/01_shield_v4_SMA.jpg)
