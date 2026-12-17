const zigbeeHerdsmanConverters = require('zigbee-herdsman-converters');
const zigbeeHerdsmanUtils = require('zigbee-herdsman-converters/lib/utils');


function getModuleVersion(module)
{
  const packageJson = require(module + '/package.json');
  const versionStr = (packageJson && packageJson.version) ? packageJson.version: '1.0';
  const parts = versionStr.split('.');
  const major = parseInt(parts[0], 10);
  const minor = parseInt(parts[1], 10) / 1000;
  return (major + minor);
}

function checkBadConvs(a, conv_type)
{
  const badIdx = a.flatMap((item, index) =>
    !item ? [index] : []
  );
  if (badIdx.length > 0) {
    console.error('PTVO: Bad ' + conv_type + ' converters: ', badIdx);
  }
}

function checkFuncs(funcs, from, to) {
  for (let i = 0; i < funcs.length; i++) {
    const func = funcs[i];
    if ((!to.hasOwnProperty(func)) && from[func]) {
      to[func] = from[func];
    }
  }
}

const exposes = zigbeeHerdsmanConverters['exposes'] || require("zigbee-herdsman-converters/lib/exposes");
const ea = exposes.access;
const e = exposes.presets;
const fz = zigbeeHerdsmanConverters.fromZigbeeConverters || zigbeeHerdsmanConverters.fromZigbee;
const tz = zigbeeHerdsmanConverters.toZigbeeConverters || zigbeeHerdsmanConverters.toZigbee;

let z2mApiVer = e.hasOwnProperty('illuminance_lux') ? 0 : 1;
const z2mConvVer = getModuleVersion('zigbee-herdsman-converters');
if (z2mConvVer >= 26.063) {
    z2mApiVer = 2;
}
const modernExtend = (z2mApiVer > 0)?  require('zigbee-herdsman-converters/lib/modernExtend'): false;
const modernExtends = [];

const ptvo_switch = (zigbeeHerdsmanConverters.findByModel)?zigbeeHerdsmanConverters.findByModel('ptvo.switch'):zigbeeHerdsmanConverters.findByDevice({modelID: 'ptvo.switch'});

fz.ptvo_on_off = {
  cluster: 'genOnOff',
  type: ['attributeReport', 'readResponse'],
  convert: (model, msg, publish, options, meta) => {
      if (msg.data.hasOwnProperty('onOff')) {
          const channel = msg.endpoint.ID;
          const endpointName = `l${channel}`;
          const binaryEndpoint = model.meta && model.meta.binaryEndpoints && model.meta.binaryEndpoints[endpointName];
          const prefix = (binaryEndpoint) ? model.meta.binaryEndpoints[endpointName] : 'state';
          const property = `${prefix}_${endpointName}`;
	  if (binaryEndpoint) {
            return {[property]: msg.data['onOff'] === 1};
          }
          return {[property]: msg.data['onOff'] === 1 ? 'ON' : 'OFF'};
      }
  },
};

const ptvo_pattern_control = (endpoint) => {
  const control = exposes.switch().withState('state', true, 'Pattern auto-change').withEndpoint(endpoint);
  control.features.push(exposes.numeric(endpoint, ea.ALL).withDescription('Pattern number'));
  return control;
};

const ptvo_pattern_shortcut = (endpoint) => {
  const control = exposes.switch().withState('state', true, 'Activate pattern').withEndpoint(endpoint);
  control.features.push(exposes.numeric(endpoint, ea.ALL).withDescription('Pattern number'));
  return control;
};

const enums_1 = (modernExtend)?  require('zigbee-herdsman/dist/zspec/zcl/definition/enums'): false;

const switchTypesList = {
    'switch': 0x00,
    'single click': 0x01,
    'multi-click': 0x02,
    'reset to defaults': 0xff,
};

const switchActionsList = {
    on: 0x00,
    off: 0x01,
    toggle: 0x02,
};

const inputLinkList = {
    no: 0x00,
    yes: 0x01,
};

const bindCommandList = {
    'on/off': 0x00,
    'toggle': 0x01,
    'change level up': 0x02,
    'change level down': 0x03,
    'change level up with off': 0x04,
    'change level down with off': 0x05,
    'recall scene 0': 0x06,
    'recall scene 1': 0x07,
    'recall scene 2': 0x08,
    'recall scene 3': 0x09,
    'recall scene 4': 0x0A,
    'recall scene 5': 0x0B,
    'dimmer': 0x0C,
    'dimmer (hue)': 0x0D,
    'dimmer (saturation)': 0x0E,
    'dimmer (color temperature)': 0x0F,
    'intruder alarm systems (ias)': 0x20,
};

function getSortedList(source) {
    const keysSorted = [];
    for (const key in source) {
        keysSorted.push([key, source[key]]);
    }

    keysSorted.sort(function(a, b) {
        return a[1] - b[1];
    });

    const result = [];
    keysSorted.forEach((item) => {
        result.push(item[0]);
    });
    return result;
}

function getListValueByKey(source, value) {
    const intVal = parseInt(value, 10);
    return source.hasOwnProperty(value) ? source[value] : intVal;
}

const getKey = (object, value) => {
    for (const key in object) {
        if (object[key] == value) return key;
    }
};

tz.ptvo_on_off_config = {
    key: ['switch_type', 'switch_actions', 'link_to_output', 'bind_command'],

    convertGet: async (entity, key, meta) => {
        const endpointName = `l${entity.ID}`;

        switch (key) {
        case 'switch_type': {
            const result = await entity.read('genOnOffSwitchCfg', [0x0000]);
            const value = getKey(switchTypesList, result.undefined);

            meta.publish({
                [`switch_type_${endpointName}`]: value,
            });

            break;
        }

        case 'switch_actions': {
            const result = await entity.read('genOnOffSwitchCfg', [0x0010]);
            const value = getKey(switchActionsList, result.undefined);

            meta.publish({
                [`switch_actions_${endpointName}`]: value,
            });

            break;
        }

        case 'link_to_output': {
            const result = await entity.read('genOnOffSwitchCfg', [0x4001]);
            const value = getKey(inputLinkList, result[0x4001]);

            meta.publish({
                [`link_to_output_${endpointName}`]: value,
            });

            break;
        }

        case 'bind_command': {
            const result = await entity.read('genOnOffSwitchCfg', [0x4002]);
            const value = getKey(bindCommandList, result[0x4002]);

            meta.publish({
                [`bind_command_${endpointName}`]: value,
            });

            break;
        }
        }
    },

    convertSet: async (entity, key, value, meta) => {
        let payload;
        let data;

        switch (key) {
        case 'switch_type':
            data = getListValueByKey(switchTypesList, value);
            payload = {switchType: data};
            break;

        case 'switch_actions':
            data = getListValueByKey(switchActionsList, value);
            payload = {switchActions: data};
            break;

        case 'link_to_output':
            data = getListValueByKey(inputLinkList, value);
            payload = {0x4001: {value: data, type: 32 /* uint8 */}};
            break;

        case 'bind_command':
            data = getListValueByKey(bindCommandList, value);
            payload = {0x4002: {value: data, type: 32 /* uint8 */}};
            break;
        }

        await entity.write('genOnOffSwitchCfg', payload);

        if (key === 'switch_type' && value === 'reset to defaults') {
            await new Promise((resolve) => setTimeout(resolve, 500));

            const result = await entity.read('genOnOffSwitchCfg', [0x0000]);
            const actualValue = getKey(switchTypesList, result.undefined);

            return {
                state: {
                    [key]: actualValue,
                },
            };
        }

        return {
            state: {
                [key]: value,
            },
        };
    },
};

fz.ptvo_on_off_config = {
    cluster: 'genOnOffSwitchCfg',
    type: ['readResponse', 'attributeReport'],
    convert: (model, msg, publish, options, meta) => {
        const channel = getKey(model.endpoint(msg.device), msg.endpoint.ID);
        const {switchActions, switchType} = msg.data;
        const inputLink = msg.data[0x4001];
        const bindCommand = msg.data[0x4002];
        return {
            [`switch_type_${channel}`]: getKey(switchTypesList, switchType),
            [`switch_actions_${channel}`]: getKey(switchActionsList, switchActions),
            [`link_to_output_${channel}`]: getKey(inputLinkList, inputLink),
            [`bind_command_${channel}`]: getKey(bindCommandList, bindCommand),
        };
    },
};

function ptvo_on_off_config_exposes(epName) {
    const features = [];
    features.push(exposes.enum('switch_type', exposes.access.ALL,
        getSortedList(switchTypesList)).withEndpoint(epName));
    features.push(exposes.enum('switch_actions', exposes.access.ALL,
        getSortedList(switchActionsList)).withEndpoint(epName));
    features.push(exposes.enum('link_to_output', exposes.access.ALL,
        getSortedList(inputLinkList)).withEndpoint(epName));
    features.push(exposes.enum('bind_command', exposes.access.ALL,
        getSortedList(bindCommandList)).withEndpoint(epName));
    return features;
}

function ptvo_on_off_config_custom_cluster() {
    // The Zigbee standard declares switchType as read-only. But we need to change it
    const clusterName = "genOnOffSwitchCfg";
    return modernExtend.deviceAddCustomCluster(clusterName, {
        ID: 0x0007,
        label: clusterName,
        name: clusterName,
        attributes: {
            switchType: { ID: 0x0000, type: enums_1.DataType.ENUM8, required: true, write: true, min: 0x00, max: 0xFF },
            switchActions: { ID: 0x0010, type: enums_1.DataType.ENUM8, required: true, write: true, min: 0, max: 2 },
        },
        commands: {},
        commandsResponse: {},
    });
}

if (modernExtend)
{
    modernExtends.push(ptvo_on_off_config_custom_cluster());
}



let ptvo;
try {
  if (z2mConvVer >= 18.0) {
    ptvo = require('zigbee-herdsman-converters/devices/custom_devices_diy');
  }
} catch (error) {
  ptvo = null;
}

if (ptvo) {
  const fz_funcs = ['ptvo_multistate_action', 'ptvo_switch_analog_input', 'ptvo_switch_uart'];
  const tz_funcs = ['ptvo_switch_trigger', 'ptvo_switch_analog_input', 'ptvo_switch_light_brightness', 'ptvo_switch_uart'];
  checkFuncs(fz_funcs, ptvo.fzLocal, fz);
  checkFuncs(tz_funcs, ptvo.tzLocal, tz);
}

const localFromZigbee = [fz.ptvo_switch_analog_input, fz.brightness, fz.ptvo_on_off, fz.color_colortemp, fz.ptvo_multistate_action, fz.ptvo_on_off_config,];
const localToZigbee = [tz.ptvo_switch_trigger, tz.on_off, tz.ptvo_switch_analog_input, tz.ptvo_switch_light_brightness, tz.light_color, tz.ptvo_on_off_config,];
// for old versions of Z2M
if (fz.ignore_basic_report) {
  localFromZigbee.unshift(fz.ignore_basic_report);
}

checkBadConvs(localFromZigbee, 'Fz');
checkBadConvs(localToZigbee, 'Tz');

const device = {
    zigbeeModel: ['ptvo_led_inform'],
    model: 'ptvo_led_inform',
    vendor: 'modkam.ru',
    description: '[Configurable firmware](https://ptvo.info/zigbee-configurable-firmware-features/)',
    fromZigbee: localFromZigbee.filter(Boolean),
    toZigbee: localToZigbee.filter(Boolean),
    exposes: [e.light_brightness_colorxy().withEndpoint('l1'),
      ptvo_pattern_control('l2'),
      ptvo_pattern_shortcut('l3'),
      ptvo_pattern_shortcut('l4'),
      ptvo_pattern_shortcut('l5'),
      ptvo_pattern_shortcut('l6'),
      ptvo_pattern_shortcut('l7'),
      e.presence().withEndpoint('l8'),
      e.action(['single', 'double', 'triple', 'hold', 'release']),
      ...ptvo_on_off_config_exposes('l1'),
      ...ptvo_on_off_config_exposes('l8'),
],
    meta: {
        multiEndpoint: true,
        binaryEndpoints: {'l8': 'presence', }, enhancedHue: false, 
    },
    endpoint: (device) => {
        return {
            l1: 1, l2: 2, l3: 3, l4: 4, l5: 5, l6: 6, l7: 7, l8: 8,
        };
    },
    extend: modernExtends,
    configure: async (device, coordinatorEndpoint, logger) => {
      let saveDevice = false;
      const endpoint = device.getEndpoint(1);
      await endpoint.read('genBasic', ['modelId', 'swBuildId', 'powerSource']);
      if (saveDevice) { device.save(); }
    },

};

module.exports = device;
