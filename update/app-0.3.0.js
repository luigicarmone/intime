(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // node_modules/js-mp3/src/consts.js
  var require_consts = __commonJS({
    "node_modules/js-mp3/src/consts.js"(exports, module) {
      var consts = {
        Version2_5: 0,
        VersionReserved: 1,
        Version2: 2,
        Version1: 3,
        LayerReserved: 0,
        Layer3: 1,
        Layer2: 2,
        Layer1: 3,
        ModeStereo: 0,
        ModeJointStereo: 1,
        ModeDualChannel: 2,
        ModeSingleChannel: 3,
        SamplesPerGr: 576,
        SamplingFrequency44100: 0,
        SamplingFrequency48000: 1,
        SamplingFrequency32000: 2,
        SamplingFrequencyReserved: 3,
        newSamplingFrequencyInstance: function(value) {
          var instance = {
            value
          };
          instance.Int = function() {
            switch (instance.value) {
              case consts.SamplingFrequency44100:
                return 44100;
              case consts.SamplingFrequency48000:
                return 48e3;
              case consts.SamplingFrequency32000:
                return 32e3;
            }
            throw new Error("not reached");
          };
          return instance;
        },
        SfBandIndicesSet: {
          0: {
            // SamplingFrequency44100
            L: [0, 4, 8, 12, 16, 20, 24, 30, 36, 44, 52, 62, 74, 90, 110, 134, 162, 196, 238, 288, 342, 418, 576],
            S: [0, 4, 8, 12, 16, 22, 30, 40, 52, 66, 84, 106, 136, 192]
          },
          1: {
            // SamplingFrequency48000
            L: [0, 4, 8, 12, 16, 20, 24, 30, 36, 42, 50, 60, 72, 88, 106, 128, 156, 190, 230, 276, 330, 384, 576],
            S: [0, 4, 8, 12, 16, 22, 28, 38, 50, 64, 80, 100, 126, 192]
          },
          2: {
            // SamplingFrequency32000
            L: [0, 4, 8, 12, 16, 20, 24, 30, 36, 44, 54, 66, 82, 102, 126, 156, 194, 240, 296, 364, 448, 550, 576],
            S: [0, 4, 8, 12, 16, 22, 30, 42, 58, 78, 104, 138, 180, 192]
          }
        }
      };
      consts.BytesPerFrame = consts.SamplesPerGr * 2 * 4;
      module.exports = consts;
    }
  });

  // node_modules/js-mp3/src/util.js
  var require_util = __commonJS({
    "node_modules/js-mp3/src/util.js"(exports, module) {
      function init2dArray(root, prop, first, second) {
        root[prop] = [];
        for (var i = 0; i < first; i++) {
          root[prop].push([]);
        }
        for (var i = 0; i < root[prop].length; i++) {
          for (var j = 0; j < second; j++) {
            root[prop][i].push(0);
          }
        }
      }
      function init3dArray(root, prop, first, second, third) {
        root[prop] = [];
        for (var i = 0; i < first; i++) {
          root[prop].push([]);
        }
        for (var i = 0; i < root[prop].length; i++) {
          for (var j = 0; j < second; j++) {
            root[prop][i].push([]);
          }
          for (var x = 0; x < root[prop][i].length; x++) {
            for (var y = 0; y < third; y++) {
              root[prop][i][x].push(0);
            }
          }
        }
      }
      function init4dArray(root, prop, first, second, third, fourth) {
        root[prop] = [];
        for (var i = 0; i < first; i++) {
          root[prop].push([]);
        }
        for (var i = 0; i < root[prop].length; i++) {
          for (var j = 0; j < second; j++) {
            root[prop][i].push([]);
          }
          for (var x = 0; x < root[prop][i].length; x++) {
            for (var y = 0; y < third; y++) {
              var a = [];
              for (var z = 0; z < fourth; z++) {
                a.push(0);
              }
              root[prop][i][x].push(a);
            }
          }
        }
      }
      function concatTypedArrays(a, b) {
        var c = new a.constructor(a.length + b.length);
        c.set(a, 0);
        c.set(b, a.length);
        return c;
      }
      function concatBuffers(a, b) {
        return concatTypedArrays(
          new Uint8Array((!!a ? a.buffer : new ArrayBuffer(0)) || a),
          new Uint8Array((!!b ? b.buffer : new ArrayBuffer(0)) || b)
        ).buffer;
      }
      function concatBytes(ui8a, byte) {
        var b = new Uint8Array(1);
        b[0] = byte;
        return concatTypedArrays(ui8a, b);
      }
      function len(v) {
        if (typeof v === "object") {
          return v.length;
        }
        return 0;
      }
      module.exports = {
        init2dArray,
        init3dArray,
        init4dArray,
        concatTypedArrays,
        concatBuffers,
        concatBytes,
        len,
        string: {
          bin: function(v) {
            return parseInt(v);
          }
        },
        number: {
          bin: function(v) {
            var sign = v < 0 ? "-" : "";
            var result = Math.abs(v).toString(2);
            while (result.length < 32) {
              result = "0" + result;
            }
            return sign + result;
          }
        }
      };
    }
  });

  // node_modules/js-mp3/src/frameheader.js
  var require_frameheader = __commonJS({
    "node_modules/js-mp3/src/frameheader.js"(exports, module) {
      var consts = require_consts();
      var Frameheader = {
        createNew: function(value) {
          var fh = {
            value
          };
          fh.id = function() {
            return (fh.value & 1572864) >>> 19 >>> 0;
          };
          fh.layer = function() {
            return (fh.value & 393216) >>> 17 >>> 0;
          };
          fh.protectionBit = function() {
            return (fh.value & 65536) >>> 16 >>> 0;
          };
          fh.bitrateIndex = function() {
            return (fh.value & 61440) >>> 12 >>> 0;
          };
          fh.samplingFrequency = function() {
            return consts.newSamplingFrequencyInstance((fh.value & 3072) >>> 10 >>> 0);
          };
          fh.paddingBit = function() {
            return (fh.value & 512) >>> 9 >>> 0;
          };
          fh.privateBit = function() {
            return (fh.value & 256) >>> 8 >>> 0;
          };
          fh.mode = function() {
            return (fh.value & 192) >>> 6 >>> 0;
          };
          fh.modeExtension = function() {
            return (fh.value & 48) >>> 4 >>> 0;
          };
          fh.useMSStereo = function() {
            if (fh.mode() !== consts.ModeJointStereo) {
              return false;
            }
            return (fh.modeExtension() & 2) !== 0;
          };
          fh.useIntensityStereo = function() {
            if (fh.mode() !== consts.ModeJointStereo) {
              return false;
            }
            return (fh.modeExtension() & 1) !== 0;
          };
          fh.copyright = function() {
            return (fh.value & 8) >>> 3 >>> 0;
          };
          fh.originalOrCopy = function() {
            return (fh.value & 4) >>> 2 >>> 0;
          };
          fh.emphasis = function() {
            return (fh.value & 3) >>> 0;
          };
          fh.isValid = function() {
            const sync = 4292870144;
            if ((fh.value & sync) >>> 0 !== sync) {
              return false;
            }
            if (fh.id() === consts.VersionReserved) {
              return false;
            }
            if (fh.bitrateIndex() === 15) {
              return false;
            }
            if (fh.samplingFrequency().value === consts.SamplingFrequencyReserved) {
              return false;
            }
            if (fh.layer() === consts.LayerReserved) {
              return false;
            }
            if (fh.emphasis() === 2) {
              return false;
            }
            return true;
          };
          fh.frameSize = function() {
            var value2 = 144 * Frameheader.bitrate(fh.layer(), fh.bitrateIndex()) / fh.samplingFrequency().Int() + fh.paddingBit();
            return Math.floor(value2);
          };
          fh.numberOfChannels = function() {
            if (fh.mode() === consts.ModeSingleChannel) {
              return 1;
            }
            return 2;
          };
          return fh;
        },
        bitrate: function(layer, index) {
          switch (layer) {
            case consts.Layer1:
              return [
                0,
                32e3,
                64e3,
                96e3,
                128e3,
                16e4,
                192e3,
                224e3,
                256e3,
                288e3,
                32e4,
                352e3,
                384e3,
                416e3,
                448e3
              ][index];
            case consts.Layer2:
              return [
                0,
                32e3,
                48e3,
                56e3,
                64e3,
                8e4,
                96e3,
                112e3,
                128e3,
                16e4,
                192e3,
                224e3,
                256e3,
                32e4,
                384e3
              ][index];
            case consts.Layer3:
              return [
                0,
                32e3,
                4e4,
                48e3,
                56e3,
                64e3,
                8e4,
                96e3,
                112e3,
                128e3,
                16e4,
                192e3,
                224e3,
                256e3,
                32e4
              ][index];
          }
          throw new Error("not reached");
        },
        read: function(source, position2) {
          var pos = position2;
          var result = source.readFull(4);
          if (result.err) {
            return {
              err: result.err
            };
          }
          var buf = result.buf;
          if (buf.byteLength < 4) {
            return {
              h: 0,
              position: 0,
              err: "UnexpectedEOF readHeader (1)"
            };
          }
          var b1 = buf[0] >>> 0;
          var b2 = buf[1] >>> 0;
          var b3 = buf[2] >>> 0;
          var b4 = buf[3] >>> 0;
          var fh = Frameheader.createNew((b1 << 24 >>> 0 | b2 << 16 >>> 0 | b3 << 8 >>> 0 | b4 << 0 >>> 0) >>> 0);
          while (!fh.isValid()) {
            result = source.readFull(1);
            if (result.err) {
              return {
                err: result.err
              };
            }
            buf = result.buf;
            if (buf.byteLength !== 1) {
              return {
                h: 0,
                position: 0,
                err: "UnexpectedEOF readHeader (2)"
              };
            }
            b1 = b2;
            b2 = b3;
            b3 = b4;
            b4 = buf[0] >>> 0;
            fh = Frameheader.createNew((b1 << 24 >>> 0 | b2 << 16 >>> 0 | b3 << 8 >>> 0 | b4 << 0 >>> 0) >>> 0);
            pos++;
          }
          if (fh.bitrateIndex() === 0) {
            return {
              h: 0,
              position: 0,
              err: "mp3: free bitrate format is not supported. Header word is " + fh.value + " at position " + position2
            };
          }
          return {
            h: fh,
            position: pos
          };
        }
      };
      module.exports = Frameheader;
    }
  });

  // node_modules/js-mp3/src/imdct.js
  var require_imdct = __commonJS({
    "node_modules/js-mp3/src/imdct.js"(exports, module) {
      var imdctWinData = [new Float32Array(36), new Float32Array(36), new Float32Array(36), new Float32Array(36)];
      var cosN12 = [];
      for (i = 0; i < 6; i++) {
        cosN12.push(new Float32Array(12));
      }
      var i;
      var cosN36 = [];
      for (i = 0; i < 18; i++) {
        cosN36.push(new Float32Array(36));
      }
      var i;
      var init = function() {
        for (var i2 = 0; i2 < 36; i2++) {
          imdctWinData[0][i2] = Math.sin(Math.PI / 36 * (i2 + 0.5));
        }
        for (var i2 = 0; i2 < 18; i2++) {
          imdctWinData[1][i2] = Math.sin(Math.PI / 36 * (i2 + 0.5));
        }
        for (var i2 = 18; i2 < 24; i2++) {
          imdctWinData[1][i2] = 1;
        }
        for (var i2 = 24; i2 < 30; i2++) {
          imdctWinData[1][i2] = Math.sin(Math.PI / 12 * (i2 + 0.5 - 18));
        }
        for (var i2 = 30; i2 < 36; i2++) {
          imdctWinData[1][i2] = 0;
        }
        for (var i2 = 0; i2 < 12; i2++) {
          imdctWinData[2][i2] = Math.sin(Math.PI / 12 * (i2 + 0.5));
        }
        for (var i2 = 12; i2 < 36; i2++) {
          imdctWinData[2][i2] = 0;
        }
        for (var i2 = 0; i2 < 6; i2++) {
          imdctWinData[3][i2] = 0;
        }
        for (var i2 = 6; i2 < 12; i2++) {
          imdctWinData[3][i2] = Math.sin(Math.PI / 12 * (i2 + 0.5 - 6));
        }
        for (var i2 = 12; i2 < 18; i2++) {
          imdctWinData[3][i2] = 1;
        }
        for (var i2 = 18; i2 < 36; i2++) {
          imdctWinData[3][i2] = Math.sin(Math.PI / 36 * (i2 + 0.5));
        }
        const cosN12_N = 12;
        for (var i2 = 0; i2 < 6; i2++) {
          for (var j = 0; j < 12; j++) {
            cosN12[i2][j] = Math.cos(Math.PI / (2 * cosN12_N) * (2 * j + 1 + cosN12_N / 2) * (2 * i2 + 1));
          }
        }
        const cosN36_N = 36;
        for (var i2 = 0; i2 < 18; i2++) {
          for (var j = 0; j < 36; j++) {
            cosN36[i2][j] = Math.cos(Math.PI / (2 * cosN36_N) * (2 * j + 1 + cosN36_N / 2) * (2 * i2 + 1));
          }
        }
      };
      init();
      var Imdct = {
        Win: function(inData, blockType) {
          var out = new Float32Array(36);
          if (blockType === 2) {
            var iwd = imdctWinData[blockType];
            const N3 = 12;
            for (var i2 = 0; i2 < 3; i2++) {
              for (var p = 0; p < N3; p++) {
                var sum = 0;
                for (var m = 0; m < N3 / 2; m++) {
                  sum += inData[i2 + 3 * m] * cosN12[m][p];
                }
                out[6 * i2 + p + 6] += sum * iwd[p];
              }
            }
            return out;
          }
          const N2 = 36;
          var iwd = imdctWinData[blockType];
          for (var p = 0; p < N2; p++) {
            var sum = 0;
            for (var m = 0; m < N2 / 2; m++) {
              sum += inData[m] * cosN36[m][p];
            }
            out[p] = sum * iwd[p];
          }
          return out;
        }
      };
      module.exports = Imdct;
    }
  });

  // node_modules/js-mp3/src/huffman.js
  var require_huffman = __commonJS({
    "node_modules/js-mp3/src/huffman.js"(exports, module) {
      var huffmanTable = new Uint16Array([
        // 1
        513,
        0,
        513,
        16,
        513,
        1,
        17,
        // 2
        513,
        0,
        1025,
        513,
        16,
        1,
        513,
        17,
        1025,
        513,
        32,
        33,
        513,
        18,
        513,
        2,
        34,
        // 3
        1025,
        513,
        0,
        1,
        513,
        17,
        513,
        16,
        1025,
        513,
        32,
        33,
        513,
        18,
        513,
        2,
        34,
        // 5
        513,
        0,
        1025,
        513,
        16,
        1,
        513,
        17,
        2049,
        1025,
        513,
        32,
        2,
        513,
        33,
        18,
        2049,
        1025,
        513,
        34,
        48,
        513,
        3,
        19,
        513,
        49,
        513,
        50,
        513,
        35,
        51,
        // 6
        1537,
        1025,
        513,
        0,
        16,
        17,
        1537,
        513,
        1,
        513,
        32,
        33,
        1537,
        513,
        18,
        513,
        2,
        34,
        1025,
        513,
        49,
        19,
        1025,
        513,
        48,
        50,
        513,
        35,
        513,
        3,
        51,
        // 7
        513,
        0,
        1025,
        513,
        16,
        1,
        2049,
        513,
        17,
        1025,
        513,
        32,
        2,
        33,
        4609,
        1537,
        513,
        18,
        513,
        34,
        48,
        1025,
        513,
        49,
        19,
        1025,
        513,
        3,
        50,
        513,
        35,
        4,
        2561,
        1025,
        513,
        64,
        65,
        513,
        20,
        513,
        66,
        36,
        3073,
        1537,
        1025,
        513,
        51,
        67,
        80,
        1025,
        513,
        52,
        5,
        81,
        1537,
        513,
        21,
        513,
        82,
        37,
        1025,
        513,
        68,
        53,
        1025,
        513,
        83,
        84,
        513,
        69,
        85,
        // 8
        1537,
        513,
        0,
        513,
        16,
        1,
        513,
        17,
        1025,
        513,
        33,
        18,
        3585,
        1025,
        513,
        32,
        2,
        513,
        34,
        1025,
        513,
        48,
        3,
        513,
        49,
        19,
        3585,
        2049,
        1025,
        513,
        50,
        35,
        513,
        64,
        4,
        513,
        65,
        513,
        20,
        66,
        3073,
        1537,
        513,
        36,
        513,
        51,
        80,
        1025,
        513,
        67,
        52,
        81,
        1537,
        513,
        21,
        513,
        5,
        82,
        1537,
        513,
        37,
        513,
        68,
        53,
        513,
        83,
        513,
        69,
        513,
        84,
        85,
        // 9
        2049,
        1025,
        513,
        0,
        16,
        513,
        1,
        17,
        2561,
        1025,
        513,
        32,
        33,
        513,
        18,
        513,
        2,
        34,
        3073,
        1537,
        1025,
        513,
        48,
        3,
        49,
        513,
        19,
        513,
        50,
        35,
        3073,
        1025,
        513,
        65,
        20,
        1025,
        513,
        64,
        51,
        513,
        66,
        36,
        2561,
        1537,
        1025,
        513,
        4,
        80,
        67,
        513,
        52,
        81,
        2049,
        1025,
        513,
        21,
        82,
        513,
        37,
        68,
        1537,
        1025,
        513,
        5,
        84,
        83,
        513,
        53,
        513,
        69,
        85,
        // 10
        513,
        0,
        1025,
        513,
        16,
        1,
        2561,
        513,
        17,
        1025,
        513,
        32,
        2,
        513,
        33,
        18,
        7169,
        2049,
        1025,
        513,
        34,
        48,
        513,
        49,
        19,
        2049,
        1025,
        513,
        3,
        50,
        513,
        35,
        64,
        1025,
        513,
        65,
        20,
        1025,
        513,
        4,
        51,
        513,
        66,
        36,
        7169,
        2561,
        1537,
        1025,
        513,
        80,
        5,
        96,
        513,
        97,
        22,
        3073,
        1537,
        1025,
        513,
        67,
        52,
        81,
        513,
        21,
        513,
        82,
        37,
        1025,
        513,
        38,
        54,
        113,
        5121,
        2049,
        513,
        23,
        1025,
        513,
        68,
        83,
        6,
        1537,
        1025,
        513,
        53,
        69,
        98,
        513,
        112,
        513,
        7,
        100,
        3585,
        1025,
        513,
        114,
        39,
        1537,
        513,
        99,
        513,
        84,
        85,
        513,
        70,
        115,
        2049,
        1025,
        513,
        55,
        101,
        513,
        86,
        116,
        1537,
        513,
        71,
        513,
        102,
        117,
        1025,
        513,
        87,
        118,
        513,
        103,
        119,
        // 11
        1537,
        513,
        0,
        513,
        16,
        1,
        2049,
        513,
        17,
        1025,
        513,
        32,
        2,
        18,
        6145,
        2049,
        513,
        33,
        513,
        34,
        513,
        48,
        3,
        1025,
        513,
        49,
        19,
        1025,
        513,
        50,
        35,
        1025,
        513,
        64,
        4,
        513,
        65,
        20,
        7681,
        4097,
        2561,
        1025,
        513,
        66,
        36,
        1025,
        513,
        51,
        67,
        80,
        1025,
        513,
        52,
        81,
        97,
        1537,
        513,
        22,
        513,
        6,
        38,
        513,
        98,
        513,
        21,
        513,
        5,
        82,
        4097,
        2561,
        1537,
        1025,
        513,
        37,
        68,
        96,
        513,
        99,
        54,
        1025,
        513,
        112,
        23,
        113,
        4097,
        1537,
        1025,
        513,
        7,
        100,
        114,
        513,
        39,
        1025,
        513,
        83,
        53,
        513,
        84,
        69,
        2561,
        1025,
        513,
        70,
        115,
        513,
        55,
        513,
        101,
        86,
        2561,
        1537,
        1025,
        513,
        85,
        87,
        116,
        513,
        71,
        102,
        1025,
        513,
        117,
        118,
        513,
        103,
        119,
        // 12
        3073,
        1025,
        513,
        16,
        1,
        513,
        17,
        513,
        0,
        513,
        32,
        2,
        4097,
        1025,
        513,
        33,
        18,
        1025,
        513,
        34,
        49,
        513,
        19,
        513,
        48,
        513,
        3,
        64,
        6657,
        2049,
        1025,
        513,
        50,
        35,
        513,
        65,
        51,
        2561,
        1025,
        513,
        20,
        66,
        513,
        36,
        513,
        4,
        80,
        1025,
        513,
        67,
        52,
        513,
        81,
        21,
        7169,
        3585,
        2049,
        1025,
        513,
        82,
        37,
        513,
        83,
        53,
        1025,
        513,
        96,
        22,
        97,
        1025,
        513,
        98,
        38,
        1537,
        1025,
        513,
        5,
        6,
        68,
        513,
        84,
        69,
        4609,
        2561,
        1025,
        513,
        99,
        54,
        1025,
        513,
        112,
        7,
        113,
        1025,
        513,
        23,
        100,
        513,
        70,
        114,
        2561,
        1537,
        513,
        39,
        513,
        85,
        115,
        513,
        55,
        86,
        2049,
        1025,
        513,
        101,
        116,
        513,
        71,
        102,
        1025,
        513,
        117,
        87,
        513,
        118,
        513,
        103,
        119,
        // 13
        513,
        0,
        1537,
        513,
        16,
        513,
        1,
        17,
        7169,
        2049,
        1025,
        513,
        32,
        2,
        513,
        33,
        18,
        2049,
        1025,
        513,
        34,
        48,
        513,
        3,
        49,
        1537,
        513,
        19,
        513,
        50,
        35,
        1025,
        513,
        64,
        4,
        65,
        17921,
        7169,
        3585,
        1537,
        513,
        20,
        513,
        51,
        66,
        1025,
        513,
        36,
        80,
        513,
        67,
        52,
        1025,
        513,
        81,
        21,
        1025,
        513,
        5,
        82,
        513,
        37,
        513,
        68,
        83,
        3585,
        2049,
        1025,
        513,
        96,
        6,
        513,
        97,
        22,
        1025,
        513,
        128,
        8,
        129,
        4097,
        2049,
        1025,
        513,
        53,
        98,
        513,
        38,
        84,
        1025,
        513,
        69,
        99,
        513,
        54,
        112,
        1537,
        1025,
        513,
        7,
        85,
        113,
        513,
        23,
        513,
        39,
        55,
        18433,
        6145,
        3073,
        1025,
        513,
        24,
        130,
        513,
        40,
        1025,
        513,
        100,
        70,
        114,
        2049,
        1025,
        513,
        132,
        72,
        513,
        144,
        9,
        513,
        145,
        25,
        6145,
        3585,
        2049,
        1025,
        513,
        115,
        101,
        513,
        86,
        116,
        1025,
        513,
        71,
        102,
        131,
        1537,
        513,
        56,
        513,
        117,
        87,
        513,
        146,
        41,
        3585,
        2049,
        1025,
        513,
        103,
        133,
        513,
        88,
        57,
        513,
        147,
        513,
        73,
        134,
        1537,
        513,
        160,
        513,
        104,
        10,
        513,
        161,
        26,
        17409,
        6145,
        3073,
        1025,
        513,
        162,
        42,
        1025,
        513,
        149,
        89,
        513,
        163,
        58,
        2049,
        1025,
        513,
        74,
        150,
        513,
        176,
        11,
        513,
        177,
        27,
        5121,
        2049,
        513,
        178,
        1025,
        513,
        118,
        119,
        148,
        1537,
        1025,
        513,
        135,
        120,
        164,
        1025,
        513,
        105,
        165,
        43,
        3073,
        1537,
        1025,
        513,
        90,
        136,
        179,
        513,
        59,
        513,
        121,
        166,
        1537,
        1025,
        513,
        106,
        180,
        192,
        1025,
        513,
        12,
        152,
        193,
        15361,
        5633,
        2561,
        1537,
        513,
        28,
        513,
        137,
        181,
        513,
        91,
        194,
        1025,
        513,
        44,
        60,
        1025,
        513,
        182,
        107,
        513,
        196,
        76,
        4097,
        2049,
        1025,
        513,
        168,
        138,
        513,
        208,
        13,
        513,
        209,
        513,
        75,
        513,
        151,
        167,
        3073,
        1537,
        513,
        195,
        513,
        122,
        153,
        1025,
        513,
        197,
        92,
        183,
        1025,
        513,
        29,
        210,
        513,
        45,
        513,
        123,
        211,
        13313,
        7169,
        3073,
        1025,
        513,
        61,
        198,
        1025,
        513,
        108,
        169,
        513,
        154,
        212,
        2049,
        1025,
        513,
        184,
        139,
        513,
        77,
        199,
        1025,
        513,
        124,
        213,
        513,
        93,
        224,
        2561,
        1025,
        513,
        225,
        30,
        1025,
        513,
        14,
        46,
        226,
        2049,
        1025,
        513,
        227,
        109,
        513,
        140,
        228,
        1025,
        513,
        229,
        186,
        240,
        9729,
        4097,
        1025,
        513,
        241,
        31,
        1537,
        1025,
        513,
        170,
        155,
        185,
        513,
        62,
        513,
        214,
        200,
        3073,
        1537,
        513,
        78,
        513,
        215,
        125,
        513,
        171,
        513,
        94,
        201,
        1537,
        513,
        15,
        513,
        156,
        110,
        513,
        242,
        47,
        8193,
        4097,
        1537,
        1025,
        513,
        216,
        141,
        63,
        1537,
        513,
        243,
        513,
        230,
        202,
        513,
        244,
        79,
        2049,
        1025,
        513,
        187,
        172,
        513,
        231,
        245,
        1025,
        513,
        217,
        157,
        513,
        95,
        232,
        7681,
        3073,
        1537,
        513,
        111,
        513,
        246,
        203,
        1025,
        513,
        188,
        173,
        218,
        2049,
        513,
        247,
        1025,
        513,
        126,
        127,
        142,
        1537,
        1025,
        513,
        158,
        174,
        204,
        513,
        248,
        143,
        4609,
        2049,
        1025,
        513,
        219,
        189,
        513,
        234,
        249,
        1025,
        513,
        159,
        235,
        513,
        190,
        513,
        205,
        250,
        3585,
        1025,
        513,
        221,
        236,
        1537,
        1025,
        513,
        233,
        175,
        220,
        513,
        206,
        251,
        2049,
        1025,
        513,
        191,
        222,
        513,
        207,
        238,
        1025,
        513,
        223,
        239,
        513,
        255,
        513,
        237,
        513,
        253,
        513,
        252,
        254,
        // 15
        4097,
        1537,
        513,
        0,
        513,
        16,
        1,
        513,
        17,
        1025,
        513,
        32,
        2,
        513,
        33,
        18,
        12801,
        4097,
        1537,
        513,
        34,
        513,
        48,
        49,
        1537,
        513,
        19,
        513,
        3,
        64,
        513,
        50,
        35,
        3585,
        1537,
        1025,
        513,
        4,
        20,
        65,
        1025,
        513,
        51,
        66,
        513,
        36,
        67,
        2561,
        1537,
        513,
        52,
        513,
        80,
        5,
        513,
        81,
        21,
        1025,
        513,
        82,
        37,
        1025,
        513,
        68,
        83,
        97,
        23041,
        9217,
        4609,
        2561,
        1537,
        513,
        53,
        513,
        96,
        6,
        513,
        22,
        98,
        1025,
        513,
        38,
        84,
        513,
        69,
        99,
        2561,
        1537,
        513,
        54,
        513,
        112,
        7,
        513,
        113,
        85,
        1025,
        513,
        23,
        100,
        513,
        114,
        39,
        6145,
        4097,
        2049,
        1025,
        513,
        70,
        115,
        513,
        55,
        101,
        1025,
        513,
        86,
        128,
        513,
        8,
        116,
        1025,
        513,
        129,
        24,
        513,
        130,
        40,
        4097,
        2049,
        1025,
        513,
        71,
        102,
        513,
        131,
        56,
        1025,
        513,
        117,
        87,
        513,
        132,
        72,
        1537,
        1025,
        513,
        144,
        25,
        145,
        1025,
        513,
        146,
        118,
        513,
        103,
        41,
        23553,
        9217,
        4609,
        2561,
        1025,
        513,
        133,
        88,
        1025,
        513,
        9,
        119,
        147,
        1025,
        513,
        57,
        148,
        513,
        73,
        134,
        2561,
        1537,
        513,
        104,
        513,
        160,
        10,
        513,
        161,
        26,
        1025,
        513,
        162,
        42,
        513,
        149,
        89,
        6657,
        3585,
        1537,
        513,
        163,
        513,
        58,
        135,
        1025,
        513,
        120,
        164,
        513,
        74,
        150,
        1537,
        1025,
        513,
        105,
        176,
        177,
        1025,
        513,
        27,
        165,
        178,
        3585,
        2049,
        1025,
        513,
        90,
        43,
        513,
        136,
        151,
        513,
        179,
        513,
        121,
        59,
        2049,
        1025,
        513,
        106,
        180,
        513,
        75,
        193,
        1025,
        513,
        152,
        137,
        513,
        28,
        181,
        20481,
        8705,
        4097,
        1537,
        1025,
        513,
        91,
        44,
        194,
        1537,
        1025,
        513,
        11,
        192,
        166,
        513,
        167,
        122,
        2561,
        1025,
        513,
        195,
        60,
        1025,
        513,
        12,
        153,
        182,
        1025,
        513,
        107,
        196,
        513,
        76,
        168,
        5121,
        2561,
        1025,
        513,
        138,
        197,
        1025,
        513,
        208,
        92,
        209,
        1025,
        513,
        183,
        123,
        513,
        29,
        513,
        13,
        45,
        3073,
        1025,
        513,
        210,
        211,
        1025,
        513,
        61,
        198,
        513,
        108,
        169,
        1537,
        1025,
        513,
        154,
        184,
        212,
        1025,
        513,
        139,
        77,
        513,
        199,
        124,
        17409,
        8705,
        4609,
        2561,
        1025,
        513,
        213,
        93,
        1025,
        513,
        224,
        14,
        225,
        1025,
        513,
        30,
        226,
        513,
        170,
        46,
        2049,
        1025,
        513,
        185,
        155,
        513,
        227,
        214,
        1025,
        513,
        109,
        62,
        513,
        200,
        140,
        4097,
        2049,
        1025,
        513,
        228,
        78,
        513,
        215,
        125,
        1025,
        513,
        229,
        186,
        513,
        171,
        94,
        2049,
        1025,
        513,
        201,
        156,
        513,
        241,
        31,
        1537,
        1025,
        513,
        240,
        110,
        242,
        513,
        47,
        230,
        9729,
        4609,
        2049,
        1025,
        513,
        216,
        243,
        513,
        63,
        244,
        1537,
        513,
        79,
        513,
        141,
        217,
        513,
        187,
        202,
        2049,
        1025,
        513,
        172,
        231,
        513,
        126,
        245,
        2049,
        1025,
        513,
        157,
        95,
        513,
        232,
        142,
        513,
        246,
        203,
        8705,
        4609,
        2561,
        1537,
        1025,
        513,
        15,
        174,
        111,
        513,
        188,
        218,
        1025,
        513,
        173,
        247,
        513,
        127,
        233,
        2049,
        1025,
        513,
        158,
        204,
        513,
        248,
        143,
        1025,
        513,
        219,
        189,
        513,
        234,
        249,
        4097,
        2049,
        1025,
        513,
        159,
        220,
        513,
        205,
        235,
        1025,
        513,
        190,
        250,
        513,
        175,
        221,
        3585,
        1537,
        1025,
        513,
        236,
        206,
        251,
        1025,
        513,
        191,
        237,
        513,
        222,
        252,
        1537,
        1025,
        513,
        207,
        253,
        238,
        1025,
        513,
        223,
        254,
        513,
        239,
        255,
        // 16
        513,
        0,
        1537,
        513,
        16,
        513,
        1,
        17,
        10753,
        2049,
        1025,
        513,
        32,
        2,
        513,
        33,
        18,
        2561,
        1537,
        513,
        34,
        513,
        48,
        3,
        513,
        49,
        19,
        2561,
        1025,
        513,
        50,
        35,
        1025,
        513,
        64,
        4,
        65,
        1537,
        513,
        20,
        513,
        51,
        66,
        1025,
        513,
        36,
        80,
        513,
        67,
        52,
        35329,
        10241,
        4097,
        1537,
        1025,
        513,
        5,
        21,
        81,
        1025,
        513,
        82,
        37,
        1025,
        513,
        68,
        53,
        83,
        2561,
        1537,
        1025,
        513,
        96,
        6,
        97,
        513,
        22,
        98,
        2049,
        1025,
        513,
        38,
        84,
        513,
        69,
        99,
        1025,
        513,
        54,
        112,
        113,
        10241,
        4609,
        2049,
        513,
        23,
        513,
        7,
        513,
        85,
        100,
        1025,
        513,
        114,
        39,
        1025,
        513,
        70,
        101,
        115,
        2561,
        1537,
        513,
        55,
        513,
        86,
        8,
        513,
        128,
        129,
        1537,
        513,
        24,
        513,
        116,
        71,
        513,
        130,
        513,
        40,
        102,
        6145,
        3585,
        2049,
        1025,
        513,
        131,
        56,
        513,
        117,
        132,
        1025,
        513,
        72,
        144,
        145,
        1537,
        513,
        25,
        513,
        9,
        118,
        513,
        146,
        41,
        3585,
        2049,
        1025,
        513,
        133,
        88,
        513,
        147,
        57,
        1025,
        513,
        160,
        10,
        26,
        2049,
        513,
        162,
        513,
        103,
        513,
        87,
        73,
        1537,
        513,
        148,
        513,
        119,
        134,
        513,
        161,
        513,
        104,
        149,
        56321,
        32257,
        12801,
        6657,
        3073,
        1537,
        513,
        42,
        513,
        89,
        58,
        513,
        163,
        513,
        135,
        120,
        2049,
        1025,
        513,
        164,
        74,
        513,
        150,
        105,
        1025,
        513,
        176,
        11,
        177,
        2561,
        1025,
        513,
        27,
        178,
        513,
        43,
        513,
        165,
        90,
        1537,
        513,
        179,
        513,
        166,
        106,
        1025,
        513,
        180,
        75,
        513,
        12,
        193,
        7681,
        3585,
        1537,
        1025,
        513,
        181,
        194,
        44,
        1025,
        513,
        167,
        195,
        513,
        107,
        196,
        2049,
        513,
        29,
        1025,
        513,
        136,
        151,
        59,
        1025,
        513,
        209,
        210,
        513,
        45,
        211,
        4609,
        1537,
        1025,
        513,
        30,
        46,
        226,
        1537,
        1025,
        513,
        121,
        152,
        192,
        513,
        28,
        513,
        137,
        91,
        3585,
        1537,
        513,
        60,
        513,
        122,
        182,
        1025,
        513,
        76,
        153,
        513,
        168,
        138,
        1537,
        513,
        13,
        513,
        197,
        92,
        1025,
        513,
        61,
        198,
        513,
        108,
        154,
        22529,
        22017,
        9217,
        4097,
        2049,
        1025,
        513,
        139,
        77,
        513,
        199,
        124,
        1025,
        513,
        213,
        93,
        513,
        224,
        14,
        2049,
        513,
        227,
        1025,
        513,
        208,
        183,
        123,
        1537,
        1025,
        513,
        169,
        184,
        212,
        513,
        225,
        513,
        170,
        185,
        6145,
        2561,
        1537,
        1025,
        513,
        155,
        214,
        109,
        513,
        62,
        200,
        1537,
        1025,
        513,
        140,
        228,
        78,
        1025,
        513,
        215,
        229,
        513,
        186,
        171,
        3073,
        1025,
        513,
        156,
        230,
        1025,
        513,
        110,
        216,
        513,
        141,
        187,
        2049,
        1025,
        513,
        231,
        157,
        513,
        232,
        142,
        1025,
        513,
        203,
        188,
        158,
        241,
        513,
        31,
        513,
        15,
        47,
        16897,
        14337,
        513,
        242,
        13313,
        12801,
        5121,
        2049,
        513,
        189,
        513,
        94,
        513,
        125,
        201,
        1537,
        513,
        202,
        513,
        172,
        126,
        1025,
        513,
        218,
        173,
        204,
        2561,
        1537,
        513,
        174,
        513,
        219,
        220,
        513,
        205,
        190,
        1537,
        1025,
        513,
        235,
        237,
        238,
        1537,
        1025,
        513,
        217,
        234,
        233,
        513,
        222,
        1025,
        513,
        221,
        236,
        206,
        63,
        240,
        1025,
        513,
        243,
        244,
        513,
        79,
        513,
        245,
        95,
        2561,
        513,
        255,
        1025,
        513,
        246,
        111,
        513,
        247,
        127,
        3073,
        1537,
        513,
        143,
        513,
        248,
        249,
        1025,
        513,
        159,
        250,
        175,
        2049,
        1025,
        513,
        251,
        191,
        513,
        252,
        207,
        1025,
        513,
        253,
        223,
        513,
        254,
        239,
        // 24
        15361,
        2049,
        1025,
        513,
        0,
        16,
        513,
        1,
        17,
        3585,
        1537,
        1025,
        513,
        32,
        2,
        33,
        513,
        18,
        513,
        34,
        513,
        48,
        3,
        3585,
        1025,
        513,
        49,
        19,
        1025,
        513,
        50,
        35,
        1025,
        513,
        64,
        4,
        65,
        2049,
        1025,
        513,
        20,
        51,
        513,
        66,
        36,
        1537,
        1025,
        513,
        67,
        52,
        81,
        1537,
        1025,
        513,
        80,
        5,
        21,
        513,
        82,
        37,
        64001,
        25089,
        8705,
        4609,
        2561,
        1025,
        513,
        68,
        83,
        513,
        53,
        513,
        96,
        6,
        1025,
        513,
        97,
        22,
        513,
        98,
        38,
        2049,
        1025,
        513,
        84,
        69,
        513,
        99,
        54,
        1025,
        513,
        113,
        85,
        513,
        100,
        70,
        8193,
        3585,
        1537,
        513,
        114,
        513,
        39,
        55,
        513,
        115,
        1025,
        513,
        112,
        7,
        23,
        2561,
        1025,
        513,
        101,
        86,
        1025,
        513,
        128,
        8,
        129,
        1025,
        513,
        116,
        71,
        513,
        24,
        130,
        4097,
        2049,
        1025,
        513,
        40,
        102,
        513,
        131,
        56,
        1025,
        513,
        117,
        87,
        513,
        132,
        72,
        2049,
        1025,
        513,
        145,
        25,
        513,
        146,
        118,
        1025,
        513,
        103,
        41,
        513,
        133,
        88,
        23553,
        8705,
        4097,
        2049,
        1025,
        513,
        147,
        57,
        513,
        148,
        73,
        1025,
        513,
        119,
        134,
        513,
        104,
        161,
        2049,
        1025,
        513,
        162,
        42,
        513,
        149,
        89,
        1025,
        513,
        163,
        58,
        513,
        135,
        513,
        120,
        74,
        5633,
        3073,
        1025,
        513,
        164,
        150,
        1025,
        513,
        105,
        177,
        513,
        27,
        165,
        1537,
        513,
        178,
        513,
        90,
        43,
        513,
        136,
        179,
        4097,
        2561,
        1537,
        513,
        144,
        513,
        9,
        160,
        513,
        151,
        121,
        1025,
        513,
        166,
        106,
        180,
        3073,
        1537,
        513,
        26,
        513,
        10,
        176,
        513,
        59,
        513,
        11,
        192,
        1025,
        513,
        75,
        193,
        513,
        152,
        137,
        17153,
        8705,
        4097,
        2049,
        1025,
        513,
        28,
        181,
        513,
        91,
        194,
        1025,
        513,
        44,
        167,
        513,
        122,
        195,
        2561,
        1537,
        513,
        60,
        513,
        12,
        208,
        513,
        182,
        107,
        1025,
        513,
        196,
        76,
        513,
        153,
        168,
        4097,
        2049,
        1025,
        513,
        138,
        197,
        513,
        92,
        209,
        1025,
        513,
        183,
        123,
        513,
        29,
        210,
        2305,
        1025,
        513,
        45,
        211,
        513,
        61,
        198,
        22010,
        1025,
        513,
        108,
        169,
        513,
        154,
        212,
        8193,
        4097,
        2049,
        1025,
        513,
        184,
        139,
        513,
        77,
        199,
        1025,
        513,
        124,
        213,
        513,
        93,
        225,
        2049,
        1025,
        513,
        30,
        226,
        513,
        170,
        185,
        1025,
        513,
        155,
        227,
        513,
        214,
        109,
        5121,
        2561,
        1537,
        513,
        62,
        513,
        46,
        78,
        513,
        200,
        140,
        1025,
        513,
        228,
        215,
        1025,
        513,
        125,
        171,
        229,
        2561,
        1025,
        513,
        186,
        94,
        513,
        201,
        513,
        156,
        110,
        2049,
        513,
        230,
        513,
        13,
        513,
        224,
        14,
        1025,
        513,
        216,
        141,
        513,
        187,
        202,
        18945,
        513,
        255,
        16385,
        14849,
        8193,
        4097,
        2049,
        1025,
        513,
        172,
        231,
        513,
        126,
        217,
        1025,
        513,
        157,
        232,
        513,
        142,
        203,
        2049,
        1025,
        513,
        188,
        218,
        513,
        173,
        233,
        1025,
        513,
        158,
        204,
        513,
        219,
        189,
        4097,
        2049,
        1025,
        513,
        234,
        174,
        513,
        220,
        205,
        1025,
        513,
        235,
        190,
        513,
        221,
        236,
        2049,
        1025,
        513,
        206,
        237,
        513,
        222,
        238,
        15,
        1025,
        513,
        240,
        31,
        241,
        1025,
        513,
        242,
        47,
        513,
        243,
        63,
        4609,
        2049,
        1025,
        513,
        244,
        79,
        513,
        245,
        95,
        1025,
        513,
        246,
        111,
        513,
        247,
        513,
        127,
        143,
        2561,
        1025,
        513,
        248,
        249,
        1025,
        513,
        159,
        175,
        250,
        2049,
        1025,
        513,
        251,
        191,
        513,
        252,
        207,
        1025,
        513,
        253,
        223,
        513,
        254,
        239,
        // 32
        513,
        0,
        2049,
        1025,
        513,
        8,
        4,
        513,
        1,
        2,
        2049,
        1025,
        513,
        12,
        10,
        513,
        3,
        6,
        1537,
        513,
        9,
        513,
        5,
        7,
        1025,
        513,
        14,
        13,
        513,
        15,
        11,
        // 33
        4097,
        2049,
        1025,
        513,
        0,
        1,
        513,
        2,
        3,
        1025,
        513,
        4,
        5,
        513,
        6,
        7,
        2049,
        1025,
        513,
        8,
        9,
        513,
        10,
        11,
        1025,
        513,
        12,
        13,
        513,
        14,
        15
      ]);
      var huffmanMain = [
        { hufftable: null, linbits: 0 },
        // Table  0
        { hufftable: huffmanTable.subarray(0, 7), linbits: 0 },
        // Table  1
        { hufftable: huffmanTable.subarray(7, 7 + 17), linbits: 0 },
        // Table  2
        { hufftable: huffmanTable.subarray(24, 24 + 17), linbits: 0 },
        // Table  3
        { hufftable: null, linbits: 0 },
        // Table  4
        { hufftable: huffmanTable.subarray(41, 41 + 31), linbits: 0 },
        // Table  5
        { hufftable: huffmanTable.subarray(72, 72 + 31), linbits: 0 },
        // Table  6
        { hufftable: huffmanTable.subarray(103, 103 + 71), linbits: 0 },
        // Table  7
        { hufftable: huffmanTable.subarray(174, 174 + 71), linbits: 0 },
        // Table  8
        { hufftable: huffmanTable.subarray(245, 245 + 71), linbits: 0 },
        // Table  9
        { hufftable: huffmanTable.subarray(316, 316 + 127), linbits: 0 },
        // Table  10
        { hufftable: huffmanTable.subarray(443, 443 + 127), linbits: 0 },
        // Table  11
        { hufftable: huffmanTable.subarray(570, 570 + 127), linbits: 0 },
        // Table  12
        { hufftable: huffmanTable.subarray(697, 697 + 511), linbits: 0 },
        // Table  13
        { hufftable: null, linbits: 0 },
        // Table  14
        { hufftable: huffmanTable.subarray(1208, 1208 + 511), linbits: 0 },
        // Table  15
        { hufftable: huffmanTable.subarray(1719, 1719 + 511), linbits: 1 },
        // Table  16
        { hufftable: huffmanTable.subarray(1719, 1719 + 511), linbits: 2 },
        // Table  17
        { hufftable: huffmanTable.subarray(1719, 1719 + 511), linbits: 3 },
        // Table  18
        { hufftable: huffmanTable.subarray(1719, 1719 + 511), linbits: 4 },
        // Table  19
        { hufftable: huffmanTable.subarray(1719, 1719 + 511), linbits: 6 },
        // Table  20
        { hufftable: huffmanTable.subarray(1719, 1719 + 511), linbits: 8 },
        // Table  21
        { hufftable: huffmanTable.subarray(1719, 1719 + 511), linbits: 10 },
        // Table  22
        { hufftable: huffmanTable.subarray(1719, 1719 + 511), linbits: 13 },
        // Table  23
        { hufftable: huffmanTable.subarray(2230, 2230 + 512), linbits: 4 },
        // Table  24
        { hufftable: huffmanTable.subarray(2230, 2230 + 512), linbits: 5 },
        // Table  25
        { hufftable: huffmanTable.subarray(2230, 2230 + 512), linbits: 6 },
        // Table  26
        { hufftable: huffmanTable.subarray(2230, 2230 + 512), linbits: 7 },
        // Table  27
        { hufftable: huffmanTable.subarray(2230, 2230 + 512), linbits: 8 },
        // Table  28
        { hufftable: huffmanTable.subarray(2230, 2230 + 512), linbits: 9 },
        // Table  29
        { hufftable: huffmanTable.subarray(2230, 2230 + 512), linbits: 11 },
        // Table  30
        { hufftable: huffmanTable.subarray(2230, 2230 + 512), linbits: 13 },
        // Table  31
        { hufftable: huffmanTable.subarray(2742, 2742 + 31), linbits: 0 },
        // Table  32
        { hufftable: huffmanTable.subarray(2773, 2773 + 31), linbits: 0 }
        // Table  33
      ];
      function decode(m, tableNum) {
        var x = 0, y = 0, v = 0, w = 0;
        var point = 0;
        var error = 1;
        var bitsleft = 32;
        var hufftable = huffmanMain[tableNum].hufftable;
        var linbits = huffmanMain[tableNum].linbits;
        if (null === hufftable) {
          return {
            x: 0,
            y: 0,
            v: 0,
            w: 0,
            err: null
          };
        }
        while (true) {
          if ((hufftable[point] & 65280) >>> 0 === 0) {
            error = 0;
            x = (hufftable[point] >>> 4 >>> 0 & 15) >>> 0;
            y = (hufftable[point] & 15) >>> 0;
            break;
          }
          if (m.Bit() !== 0) {
            while ((hufftable[point] & 255) >>> 0 >= 250) {
              point += (hufftable[point] & 255) >>> 0;
            }
            point += (hufftable[point] & 255) >>> 0;
          } else {
            while (hufftable[point] >>> 8 >>> 0 >= 250) {
              point += hufftable[point] >>> 8 >>> 0;
            }
            point += hufftable[point] >>> 8 >>> 0;
          }
          bitsleft--;
          if (bitsleft <= 0 || point >= hufftable.length) {
            break;
          }
        }
        if (error !== 0) {
          return {
            x: 0,
            y: 0,
            v: 0,
            w: 0,
            err: "mp3: illegal Huff code in data. bleft = " + bitsleft + ", point = " + point + ". tab = " + tableNum + "."
          };
        }
        if (tableNum > 31) {
          v = (y >>> 3 >>> 0 & 1) >>> 0;
          w = (y >>> 2 >>> 0 & 1) >>> 0;
          x = (y >>> 1 >>> 0 & 1) >>> 0;
          y = (y & 1) >>> 0;
          if (v !== 0 && m.Bit() === 1) {
            v = -v;
          }
          if (w !== 0 && m.Bit() === 1) {
            w = -w;
          }
          if (x !== 0 && m.Bit() === 1) {
            x = -x;
          }
          if (y !== 0 && m.Bit() === 1) {
            y = -y;
          }
        } else {
          if (linbits !== 0 && x === 15) {
            x += m.Bits(linbits);
          }
          if (x !== 0 && m.Bit() === 1) {
            x = -x;
          }
          if (linbits !== 0 && y === 15) {
            y += m.Bits(linbits);
          }
          if (y !== 0 && m.Bit() === 1) {
            y = -y;
          }
        }
        return {
          x,
          y,
          v,
          w,
          err: null
        };
      }
      module.exports = {
        decode
      };
    }
  });

  // node_modules/js-mp3/src/bits.js
  var require_bits = __commonJS({
    "node_modules/js-mp3/src/bits.js"(exports, module) {
      var Bits = {
        createNew: function(vec) {
          var bits = {
            vec,
            // ArrayBuffer
            bitPos: 0,
            bytePos: 0
          };
          bits.Bit = function() {
            if (bits.vec.byteLength <= bits.bytePos) {
              return 0;
            }
            var dv = new DataView(bits.vec, bits.bytePos);
            var tmp = dv.getUint8(0) >>> 7 - bits.bitPos >>> 0;
            tmp &= 1;
            bits.bytePos += bits.bitPos + 1 >>> 3 >>> 0;
            bits.bitPos = bits.bitPos + 1 & 7;
            return tmp;
          };
          bits.Bits = function(num) {
            if (num === 0) {
              return 0;
            }
            if (bits.vec.byteLength <= bits.bytePos) {
              return 0;
            }
            var bb = new DataView(bits.vec, bits.bytePos);
            var tmp = (getValue(bb, 0) << 24 >>> 0 | getValue(bb, 1) << 16 >>> 0 | getValue(bb, 2) << 8 >>> 0 | getValue(bb, 3) >>> 0) >>> 0;
            tmp = tmp << bits.bitPos >>> 0;
            tmp = tmp >>> 32 - num >>> 0;
            bits.bytePos += bits.bitPos + num >>> 3 >>> 0;
            bits.bitPos = bits.bitPos + num & 7;
            return tmp;
          };
          bits.Tail = function(offset) {
            var a = new Uint8Array(bits.vec);
            return a.slice(bits.vec.byteLength - offset).buffer;
          };
          bits.LenInBytes = function() {
            return bits.vec.byteLength;
          };
          bits.BitPos = function() {
            return (bits.bytePos << 3 >>> 0) + bits.bitPos;
          };
          bits.SetPos = function(pos) {
            bits.bytePos = pos >>> 3 >>> 0;
            bits.bitPos = (pos & 7) >>> 0;
          };
          return bits;
        },
        append: function(bits, buf) {
          return Bits.createNew(bits.vec.concat(buf));
        }
      };
      var getValue = function(dv, index) {
        if (index >= dv.byteLength) {
          return 0;
        }
        return dv.getUint8(index);
      };
      module.exports = Bits;
    }
  });

  // node_modules/js-mp3/src/maindata.js
  var require_maindata = __commonJS({
    "node_modules/js-mp3/src/maindata.js"(exports, module) {
      var util = require_util();
      var consts = require_consts();
      var huffman = require_huffman();
      var bits = require_bits();
      var scalefacSizes = [
        [0, 0],
        [0, 1],
        [0, 2],
        [0, 3],
        [3, 0],
        [1, 1],
        [1, 2],
        [1, 3],
        [2, 1],
        [2, 2],
        [2, 3],
        [3, 1],
        [3, 2],
        [3, 3],
        [4, 2],
        [4, 3]
      ];
      var MainData = {
        createNew: function() {
          var mainData = {};
          util.init3dArray(mainData, "ScalefacL", 2, 2, 22);
          util.init4dArray(mainData, "ScalefacS", 2, 2, 13, 3);
          util.init3dArray(mainData, "Is", 2, 2, 576);
          return mainData;
        },
        read: function(source, prev, fh, si) {
          var nch = fh.numberOfChannels();
          var framesize = fh.frameSize();
          if (framesize > 2e3) {
            return {
              v: null,
              bits: null,
              err: "mp3: framesize = " + framesize
            };
          }
          var sideinfo_size = 32;
          if (nch === 1) {
            sideinfo_size = 17;
          }
          var main_data_size = framesize - sideinfo_size - 4;
          if (fh.protectionBit() === 0) {
            main_data_size -= 2;
          }
          var result = read(source, prev, main_data_size, si.MainDataBegin);
          if (result.err) {
            return {
              v: null,
              bits: null,
              err: result.err
            };
          }
          var b = result.b;
          var md = MainData.createNew();
          for (var gr = 0; gr < 2; gr++) {
            for (var ch = 0; ch < nch; ch++) {
              var part_2_start = b.BitPos();
              var slen1 = scalefacSizes[si.ScalefacCompress[gr][ch]][0];
              var slen2 = scalefacSizes[si.ScalefacCompress[gr][ch]][1];
              if (si.WinSwitchFlag[gr][ch] === 1 && si.BlockType[gr][ch] === 2) {
                if (si.MixedBlockFlag[gr][ch] !== 0) {
                  for (var sfb = 0; sfb < 8; sfb++) {
                    md.ScalefacL[gr][ch][sfb] = b.Bits(slen1);
                  }
                  for (var sfb = 3; sfb < 12; sfb++) {
                    var nbits = slen2;
                    if (sfb < 6) {
                      nbits = slen1;
                    }
                    for (var win = 0; win < 3; win++) {
                      md.ScalefacS[gr][ch][sfb][win] = b.Bits(nbits);
                    }
                  }
                } else {
                  for (var sfb = 0; sfb < 12; sfb++) {
                    var nbits = slen2;
                    if (sfb < 6) {
                      nbits = slen1;
                    }
                    for (var win = 0; win < 3; win++) {
                      md.ScalefacS[gr][ch][sfb][win] = b.Bits(nbits);
                    }
                  }
                }
              } else {
                if (si.Scfsi[ch][0] === 0 || gr === 0) {
                  for (var sfb = 0; sfb < 6; sfb++) {
                    md.ScalefacL[gr][ch][sfb] = b.Bits(slen1);
                  }
                } else if (si.Scfsi[ch][0] === 1 && gr === 1) {
                  for (var sfb = 0; sfb < 6; sfb++) {
                    md.ScalefacL[1][ch][sfb] = md.ScalefacL[0][ch][sfb];
                  }
                }
                if (si.Scfsi[ch][1] === 0 || gr === 0) {
                  for (var sfb = 6; sfb < 11; sfb++) {
                    md.ScalefacL[gr][ch][sfb] = b.Bits(slen1);
                  }
                } else if (si.Scfsi[ch][1] === 1 && gr === 1) {
                  for (var sfb = 6; sfb < 11; sfb++) {
                    md.ScalefacL[1][ch][sfb] = md.ScalefacL[0][ch][sfb];
                  }
                }
                if (si.Scfsi[ch][2] === 0 || gr === 0) {
                  for (var sfb = 11; sfb < 16; sfb++) {
                    md.ScalefacL[gr][ch][sfb] = b.Bits(slen2);
                  }
                } else if (si.Scfsi[ch][2] === 1 && gr === 1) {
                  for (var sfb = 11; sfb < 16; sfb++) {
                    md.ScalefacL[1][ch][sfb] = md.ScalefacL[0][ch][sfb];
                  }
                }
                if (si.Scfsi[ch][3] === 0 || gr === 0) {
                  for (var sfb = 16; sfb < 21; sfb++) {
                    md.ScalefacL[gr][ch][sfb] = b.Bits(slen2);
                  }
                } else if (si.Scfsi[ch][3] === 1 && gr === 1) {
                  for (var sfb = 16; sfb < 21; sfb++) {
                    md.ScalefacL[1][ch][sfb] = md.ScalefacL[0][ch][sfb];
                  }
                }
              }
              var err2 = readHuffman(b, fh, si, md, part_2_start, gr, ch);
              if (err2) {
                return {
                  v: null,
                  bits: null,
                  err: err2
                };
              }
            }
          }
          return {
            v: md,
            bits: b,
            err: null
          };
        }
      };
      var read = function(source, prev, size, offset) {
        if (size > 1500) {
          return {
            b: null,
            err: "mp3: size = " + size
          };
        }
        if (prev !== null && offset > prev.LenInBytes()) {
          var buf = new Uint8Array(source, 0, size);
          if (buf.byteLength < size) {
            return {
              b: null,
              err: "maindata.Read (1)"
            };
          }
          return {
            m: bits.append(prev, buf),
            err: null
          };
        }
        var vec;
        if (prev !== null) {
          vec = prev.Tail(offset);
        }
        var result = source.readFull(size);
        if (result.err) {
          return {
            err: result.err
          };
        }
        var buf = result.buf;
        if (buf.byteLength < size) {
          return {
            b: null,
            err: "maindata.Read (2)"
          };
        }
        return {
          b: bits.createNew(util.concatBuffers(vec, new Uint8Array(buf.slice()).buffer)),
          err: null
        };
      };
      var readHuffman = function(m, header, sideInfo, mainData, part_2_start, gr, ch) {
        if (sideInfo.Part2_3Length[gr][ch] === 0) {
          for (var i = 0; i < consts.SamplesPerGr; i++) {
            mainData.Is[gr][ch][i] = 0;
          }
          return null;
        }
        var bit_pos_end = part_2_start + sideInfo.Part2_3Length[gr][ch] - 1;
        var region_1_start = 0;
        var region_2_start = 0;
        if (sideInfo.WinSwitchFlag[gr][ch] === 1 && sideInfo.BlockType[gr][ch] === 2) {
          region_1_start = 36;
          region_2_start = consts.SamplesPerGr;
        } else {
          var sfreq = header.samplingFrequency().value;
          var l = consts.SfBandIndicesSet[sfreq].L;
          var i = sideInfo.Region0Count[gr][ch] + 1;
          if (i < 0 || util.len(l) <= i) {
            return "mp3: readHuffman failed: invalid index i: " + i;
          }
          region_1_start = l[i];
          var j = sideInfo.Region0Count[gr][ch] + sideInfo.Region1Count[gr][ch] + 2;
          if (j < 0 || util.len(l) <= j) {
            return "mp3: readHuffman failed: invalid index j: " + j;
          }
          region_2_start = l[j];
        }
        for (var is_pos = 0; is_pos < sideInfo.BigValues[gr][ch] * 2; is_pos++) {
          if (is_pos >= util.len(mainData.Is[gr][ch])) {
            return "mp3: is_pos was too big: " + is_pos;
          }
          var table_num = 0;
          if (is_pos < region_1_start) {
            table_num = sideInfo.TableSelect[gr][ch][0];
          } else if (is_pos < region_2_start) {
            table_num = sideInfo.TableSelect[gr][ch][1];
          } else {
            table_num = sideInfo.TableSelect[gr][ch][2];
          }
          var result = huffman.decode(m, table_num);
          if (result.err) {
            return err;
          }
          mainData.Is[gr][ch][is_pos] = result.x;
          is_pos++;
          mainData.Is[gr][ch][is_pos] = result.y;
        }
        var table_num = sideInfo.Count1TableSelect[gr][ch] + 32;
        var is_pos = sideInfo.BigValues[gr][ch] * 2;
        for (; is_pos <= 572 && m.BitPos() <= bit_pos_end; ) {
          var result = huffman.decode(m, table_num);
          if (result.err) {
            return err;
          }
          mainData.Is[gr][ch][is_pos] = result.v;
          is_pos++;
          if (is_pos >= consts.SamplesPerGr) {
            break;
          }
          mainData.Is[gr][ch][is_pos] = result.w;
          is_pos++;
          if (is_pos >= consts.SamplesPerGr) {
            break;
          }
          mainData.Is[gr][ch][is_pos] = result.x;
          is_pos++;
          if (is_pos >= consts.SamplesPerGr) {
            break;
          }
          mainData.Is[gr][ch][is_pos] = result.y;
          is_pos++;
        }
        if (m.BitPos() > bit_pos_end + 1) {
          is_pos -= 4;
        }
        sideInfo.Count1[gr][ch] = is_pos;
        for (; is_pos < consts.SamplesPerGr; ) {
          mainData.Is[gr][ch][is_pos] = 0;
          is_pos++;
        }
        m.SetPos(bit_pos_end + 1);
        return null;
      };
      module.exports = MainData;
    }
  });

  // node_modules/js-mp3/src/sideinfo.js
  var require_sideinfo = __commonJS({
    "node_modules/js-mp3/src/sideinfo.js"(exports, module) {
      var Bits = require_bits();
      var consts = require_consts();
      var util = require_util();
      var Sideinfo = {
        createNew: function() {
          var sideinfo = {};
          util.init2dArray(sideinfo, "Scfsi", 2, 4);
          util.init2dArray(sideinfo, "Part2_3Length", 2, 2);
          util.init2dArray(sideinfo, "BigValues", 2, 2);
          util.init2dArray(sideinfo, "GlobalGain", 2, 2);
          util.init2dArray(sideinfo, "ScalefacCompress", 2, 2);
          util.init2dArray(sideinfo, "WinSwitchFlag", 2, 2);
          util.init2dArray(sideinfo, "BlockType", 2, 2);
          util.init2dArray(sideinfo, "MixedBlockFlag", 2, 2);
          util.init3dArray(sideinfo, "TableSelect", 2, 2, 3);
          util.init3dArray(sideinfo, "SubblockGain", 2, 2, 3);
          util.init2dArray(sideinfo, "Region0Count", 2, 2);
          util.init2dArray(sideinfo, "Region1Count", 2, 2);
          util.init2dArray(sideinfo, "Preflag", 2, 2);
          util.init2dArray(sideinfo, "ScalefacScale", 2, 2);
          util.init2dArray(sideinfo, "Count1TableSelect", 2, 2);
          util.init2dArray(sideinfo, "Count1", 2, 2);
          return sideinfo;
        },
        read: function(source, fheader, pos) {
          var nch = fheader.numberOfChannels();
          var framesize = fheader.frameSize();
          if (framesize > 2e3) {
            return {
              v: null,
              err: "mp3: framesize = " + framesize
            };
          }
          var sideinfo_size = 32;
          if (nch === 1) {
            sideinfo_size = 17;
          }
          var main_data_size = framesize - sideinfo_size - 4;
          if (fheader.protectionBit() === 0) {
            main_data_size -= 2;
          }
          var result = source.readFull(sideinfo_size);
          if (result.err) {
            return {
              err: result.err
            };
          }
          var buf = result.buf;
          if (buf.byteLength < sideinfo_size) {
            return {
              v: null,
              pos,
              err: "mp3: couldn't read sideinfo " + sideinfo_size + " bytes"
            };
          }
          var s = Bits.createNew(new Uint8Array(buf.slice()).buffer);
          var si = Sideinfo.createNew();
          si.MainDataBegin = s.Bits(9);
          if (fheader.mode() === consts.ModeSingleChannel) {
            si.PrivateBits = s.Bits(5);
          } else {
            si.PrivateBits = s.Bits(3);
          }
          for (var ch = 0; ch < nch; ch++) {
            for (var scfsi_band = 0; scfsi_band < 4; scfsi_band++) {
              si.Scfsi[ch][scfsi_band] = s.Bits(1);
            }
          }
          for (var gr = 0; gr < 2; gr++) {
            for (var ch = 0; ch < nch; ch++) {
              si.Part2_3Length[gr][ch] = s.Bits(12);
              si.BigValues[gr][ch] = s.Bits(9);
              si.GlobalGain[gr][ch] = s.Bits(8);
              si.ScalefacCompress[gr][ch] = s.Bits(4);
              si.WinSwitchFlag[gr][ch] = s.Bits(1);
              if (si.WinSwitchFlag[gr][ch] === 1) {
                si.BlockType[gr][ch] = s.Bits(2);
                si.MixedBlockFlag[gr][ch] = s.Bits(1);
                for (var region = 0; region < 2; region++) {
                  si.TableSelect[gr][ch][region] = s.Bits(5);
                }
                for (var window2 = 0; window2 < 3; window2++) {
                  si.SubblockGain[gr][ch][window2] = s.Bits(3);
                }
                if (si.BlockType[gr][ch] === 2 && si.MixedBlockFlag[gr][ch] === 0) {
                  si.Region0Count[gr][ch] = 8;
                } else {
                  si.Region0Count[gr][ch] = 7;
                }
                si.Region1Count[gr][ch] = 20 - si.Region0Count[gr][ch];
              } else {
                for (var region = 0; region < 3; region++) {
                  si.TableSelect[gr][ch][region] = s.Bits(5);
                }
                si.Region0Count[gr][ch] = s.Bits(4);
                si.Region1Count[gr][ch] = s.Bits(3);
                si.BlockType[gr][ch] = 0;
              }
              si.Preflag[gr][ch] = s.Bits(1);
              si.ScalefacScale[gr][ch] = s.Bits(1);
              si.Count1TableSelect[gr][ch] = s.Bits(1);
            }
          }
          return {
            v: si,
            err: null
          };
        }
      };
      module.exports = Sideinfo;
    }
  });

  // node_modules/js-mp3/src/frame.js
  var require_frame = __commonJS({
    "node_modules/js-mp3/src/frame.js"(exports, module) {
      var consts = require_consts();
      var util = require_util();
      var Frameheader = require_frameheader();
      var Imdct = require_imdct();
      var Maindata = require_maindata();
      var Sideinfo = require_sideinfo();
      var powtab34 = new Float64Array(8207);
      var pretab_data = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 3, 3, 3, 2, 0];
      var pretab = new Float64Array(pretab_data.length);
      pretab.set(pretab_data);
      for (i = 0; i < powtab34.length; i++) {
        powtab34[i] = Math.pow(i, 4 / 3);
      }
      var i;
      var synthNWin = [];
      for (i = 0; i < 64; i++) {
        synthNWin.push(new Float32Array(32));
      }
      var i;
      for (i = 0; i < 64; i++) {
        for (j = 0; j < 32; j++) {
          synthNWin[i][j] = Math.cos((16 + i) * (2 * j + 1) * (Math.PI / 64));
        }
      }
      var j;
      var i;
      var synthDtbl = new Float32Array([
        0,
        -15259e-9,
        -15259e-9,
        -15259e-9,
        -15259e-9,
        -15259e-9,
        -15259e-9,
        -30518e-9,
        -30518e-9,
        -30518e-9,
        -30518e-9,
        -45776e-9,
        -45776e-9,
        -61035e-9,
        -61035e-9,
        -76294e-9,
        -76294e-9,
        -91553e-9,
        -106812e-9,
        -106812e-9,
        -12207e-8,
        -137329e-9,
        -152588e-9,
        -167847e-9,
        -198364e-9,
        -213623e-9,
        -244141e-9,
        -259399e-9,
        -289917e-9,
        -320435e-9,
        -366211e-9,
        -396729e-9,
        -442505e-9,
        -473022e-9,
        -534058e-9,
        -579834e-9,
        -62561e-8,
        -686646e-9,
        -747681e-9,
        -808716e-9,
        -88501e-8,
        -961304e-9,
        -1037598e-9,
        -1113892e-9,
        -1205444e-9,
        -1296997e-9,
        -138855e-8,
        -1480103e-9,
        -1586914e-9,
        -1693726e-9,
        -1785278e-9,
        -1907349e-9,
        -201416e-8,
        -2120972e-9,
        -2243042e-9,
        -2349854e-9,
        -2456665e-9,
        -2578735e-9,
        -2685547e-9,
        -2792358e-9,
        -289917e-8,
        -2990723e-9,
        -3082275e-9,
        -3173828e-9,
        3250122e-9,
        3326416e-9,
        3387451e-9,
        3433228e-9,
        3463745e-9,
        3479004e-9,
        3479004e-9,
        3463745e-9,
        3417969e-9,
        3372192e-9,
        328064e-8,
        3173828e-9,
        3051758e-9,
        2883911e-9,
        2700806e-9,
        2487183e-9,
        2227783e-9,
        1937866e-9,
        1617432e-9,
        1266479e-9,
        869751e-9,
        442505e-9,
        -30518e-9,
        -549316e-9,
        -1098633e-9,
        -1693726e-9,
        -2334595e-9,
        -3005981e-9,
        -3723145e-9,
        -4486084e-9,
        -52948e-7,
        -6118774e-9,
        -7003784e-9,
        -7919312e-9,
        -8865356e-9,
        -9841919e-9,
        -0.010848999,
        -0.011886597,
        -0.012939453,
        -0.014022827,
        -0.01512146,
        -0.016235352,
        -0.017349243,
        -0.018463135,
        -0.019577026,
        -0.020690918,
        -0.021789551,
        -0.022857666,
        -0.023910522,
        -0.024932861,
        -0.025909424,
        -0.02684021,
        -0.02772522,
        -0.028533936,
        -0.029281616,
        -0.029937744,
        -0.030532837,
        -0.031005859,
        -0.031387329,
        -0.031661987,
        -0.031814575,
        -0.031845093,
        -0.031738281,
        -0.031478882,
        0.031082153,
        0.030517578,
        0.029785156,
        0.028884888,
        0.027801514,
        0.026535034,
        0.025085449,
        0.023422241,
        0.021575928,
        0.01953125,
        0.01725769,
        0.014801025,
        0.012115479,
        9231567e-9,
        6134033e-9,
        2822876e-9,
        -686646e-9,
        -4394531e-9,
        -831604e-8,
        -0.012420654,
        -0.016708374,
        -0.021179199,
        -0.025817871,
        -0.030609131,
        -0.035552979,
        -0.040634155,
        -0.045837402,
        -0.051132202,
        -0.056533813,
        -0.06199646,
        -0.067520142,
        -0.073059082,
        -0.07862854,
        -0.084182739,
        -0.089706421,
        -0.095169067,
        -0.100540161,
        -0.105819702,
        -0.110946655,
        -0.115921021,
        -0.120697021,
        -0.125259399,
        -0.129562378,
        -0.133590698,
        -0.137298584,
        -0.140670776,
        -0.143676758,
        -0.146255493,
        -0.148422241,
        -0.150115967,
        -0.151306152,
        -0.15196228,
        -0.152069092,
        -0.151596069,
        -0.150497437,
        -0.148773193,
        -0.146362305,
        -0.143264771,
        -0.139450073,
        -0.134887695,
        -0.129577637,
        -0.123474121,
        -0.116577148,
        -0.108856201,
        0.100311279,
        0.090927124,
        0.080688477,
        0.069595337,
        0.057617188,
        0.044784546,
        0.031082153,
        0.01651001,
        1068115e-9,
        -0.015228271,
        -0.03237915,
        -0.050354004,
        -0.069168091,
        -0.088775635,
        -0.109161377,
        -0.130310059,
        -0.152206421,
        -0.174789429,
        -0.198059082,
        -0.221984863,
        -0.246505737,
        -0.271591187,
        -0.297210693,
        -0.323318481,
        -0.349868774,
        -0.376800537,
        -0.404083252,
        -0.431655884,
        -0.459472656,
        -0.487472534,
        -0.515609741,
        -0.543823242,
        -0.572036743,
        -0.600219727,
        -0.628295898,
        -0.656219482,
        -0.683914185,
        -0.71131897,
        -0.738372803,
        -0.765029907,
        -0.791213989,
        -0.816864014,
        -0.841949463,
        -0.866363525,
        -0.890090942,
        -0.91305542,
        -0.935195923,
        -0.956481934,
        -0.976852417,
        -0.996246338,
        -1.01461792,
        -1.031936646,
        -1.048156738,
        -1.063217163,
        -1.07711792,
        -1.089782715,
        -1.101211548,
        -1.111373901,
        -1.120223999,
        -1.127746582,
        -1.133926392,
        -1.138763428,
        -1.142211914,
        -1.144287109,
        1.144989014,
        1.144287109,
        1.142211914,
        1.138763428,
        1.133926392,
        1.127746582,
        1.120223999,
        1.111373901,
        1.101211548,
        1.089782715,
        1.07711792,
        1.063217163,
        1.048156738,
        1.031936646,
        1.01461792,
        0.996246338,
        0.976852417,
        0.956481934,
        0.935195923,
        0.91305542,
        0.890090942,
        0.866363525,
        0.841949463,
        0.816864014,
        0.791213989,
        0.765029907,
        0.738372803,
        0.71131897,
        0.683914185,
        0.656219482,
        0.628295898,
        0.600219727,
        0.572036743,
        0.543823242,
        0.515609741,
        0.487472534,
        0.459472656,
        0.431655884,
        0.404083252,
        0.376800537,
        0.349868774,
        0.323318481,
        0.297210693,
        0.271591187,
        0.246505737,
        0.221984863,
        0.198059082,
        0.174789429,
        0.152206421,
        0.130310059,
        0.109161377,
        0.088775635,
        0.069168091,
        0.050354004,
        0.03237915,
        0.015228271,
        -1068115e-9,
        -0.01651001,
        -0.031082153,
        -0.044784546,
        -0.057617188,
        -0.069595337,
        -0.080688477,
        -0.090927124,
        0.100311279,
        0.108856201,
        0.116577148,
        0.123474121,
        0.129577637,
        0.134887695,
        0.139450073,
        0.143264771,
        0.146362305,
        0.148773193,
        0.150497437,
        0.151596069,
        0.152069092,
        0.15196228,
        0.151306152,
        0.150115967,
        0.148422241,
        0.146255493,
        0.143676758,
        0.140670776,
        0.137298584,
        0.133590698,
        0.129562378,
        0.125259399,
        0.120697021,
        0.115921021,
        0.110946655,
        0.105819702,
        0.100540161,
        0.095169067,
        0.089706421,
        0.084182739,
        0.07862854,
        0.073059082,
        0.067520142,
        0.06199646,
        0.056533813,
        0.051132202,
        0.045837402,
        0.040634155,
        0.035552979,
        0.030609131,
        0.025817871,
        0.021179199,
        0.016708374,
        0.012420654,
        831604e-8,
        4394531e-9,
        686646e-9,
        -2822876e-9,
        -6134033e-9,
        -9231567e-9,
        -0.012115479,
        -0.014801025,
        -0.01725769,
        -0.01953125,
        -0.021575928,
        -0.023422241,
        -0.025085449,
        -0.026535034,
        -0.027801514,
        -0.028884888,
        -0.029785156,
        -0.030517578,
        0.031082153,
        0.031478882,
        0.031738281,
        0.031845093,
        0.031814575,
        0.031661987,
        0.031387329,
        0.031005859,
        0.030532837,
        0.029937744,
        0.029281616,
        0.028533936,
        0.02772522,
        0.02684021,
        0.025909424,
        0.024932861,
        0.023910522,
        0.022857666,
        0.021789551,
        0.020690918,
        0.019577026,
        0.018463135,
        0.017349243,
        0.016235352,
        0.01512146,
        0.014022827,
        0.012939453,
        0.011886597,
        0.010848999,
        9841919e-9,
        8865356e-9,
        7919312e-9,
        7003784e-9,
        6118774e-9,
        52948e-7,
        4486084e-9,
        3723145e-9,
        3005981e-9,
        2334595e-9,
        1693726e-9,
        1098633e-9,
        549316e-9,
        30518e-9,
        -442505e-9,
        -869751e-9,
        -1266479e-9,
        -1617432e-9,
        -1937866e-9,
        -2227783e-9,
        -2487183e-9,
        -2700806e-9,
        -2883911e-9,
        -3051758e-9,
        -3173828e-9,
        -328064e-8,
        -3372192e-9,
        -3417969e-9,
        -3463745e-9,
        -3479004e-9,
        -3479004e-9,
        -3463745e-9,
        -3433228e-9,
        -3387451e-9,
        -3326416e-9,
        3250122e-9,
        3173828e-9,
        3082275e-9,
        2990723e-9,
        289917e-8,
        2792358e-9,
        2685547e-9,
        2578735e-9,
        2456665e-9,
        2349854e-9,
        2243042e-9,
        2120972e-9,
        201416e-8,
        1907349e-9,
        1785278e-9,
        1693726e-9,
        1586914e-9,
        1480103e-9,
        138855e-8,
        1296997e-9,
        1205444e-9,
        1113892e-9,
        1037598e-9,
        961304e-9,
        88501e-8,
        808716e-9,
        747681e-9,
        686646e-9,
        62561e-8,
        579834e-9,
        534058e-9,
        473022e-9,
        442505e-9,
        396729e-9,
        366211e-9,
        320435e-9,
        289917e-9,
        259399e-9,
        244141e-9,
        213623e-9,
        198364e-9,
        167847e-9,
        152588e-9,
        137329e-9,
        12207e-8,
        106812e-9,
        106812e-9,
        91553e-9,
        76294e-9,
        76294e-9,
        61035e-9,
        61035e-9,
        45776e-9,
        45776e-9,
        30518e-9,
        30518e-9,
        30518e-9,
        30518e-9,
        15259e-9,
        15259e-9,
        15259e-9,
        15259e-9,
        15259e-9,
        15259e-9
      ], 0, 512);
      var cs = new Float32Array([
        0.857493,
        0.881742,
        0.949629,
        0.983315,
        0.995518,
        0.999161,
        0.999899,
        0.999993
      ]);
      var ca = new Float32Array([
        -0.514496,
        -0.471732,
        -0.313377,
        -0.181913,
        -0.094574,
        -0.040966,
        -0.014199,
        -37e-4
      ]);
      var isRatios = [0, 0.267949, 0.57735, 1, 1.732051, 3.732051];
      var Frame = {
        createNew: function(header, sideInfo, mainData, mainDataBits) {
          var frame = {
            header,
            sideInfo,
            mainData,
            mainDataBits
          };
          frame.store = new Array(2);
          for (var i2 = 0; i2 < frame.store.length; i2++) {
            var a = new Array(32);
            for (var j2 = 0; j2 < a.length; j2++) {
              a[j2] = new Float32Array(18);
            }
            frame.store[i2] = a;
          }
          frame.v_vec = new Array(2);
          for (var i2 = 0; i2 < frame.v_vec.length; i2++) {
            frame.v_vec[i2] = new Float32Array(1024);
          }
          frame.decode = function() {
            var nch = frame.header.numberOfChannels();
            var out;
            if (nch === 1) {
              out = new Uint8Array(consts.BytesPerFrame / 2);
            } else {
              out = new Uint8Array(consts.BytesPerFrame);
            }
            for (var gr = 0; gr < 2; gr++) {
              for (var ch = 0; ch < nch; ch++) {
                frame.requantize(gr, ch);
                frame.reorder(gr, ch);
              }
              frame.stereo(gr);
              for (var ch = 0; ch < nch; ch++) {
                frame.antialias(gr, ch);
                frame.hybridSynthesis(gr, ch);
                frame.frequencyInversion(gr, ch);
                if (nch === 1) {
                  frame.subbandSynthesis(gr, ch, out.subarray(consts.SamplesPerGr * 4 * gr / 2));
                } else {
                  frame.subbandSynthesis(gr, ch, out.subarray(consts.SamplesPerGr * 4 * gr));
                }
              }
            }
            return out;
          };
          frame.antialias = function(gr, ch) {
            if (frame.sideInfo.WinSwitchFlag[gr][ch] === 1 && frame.sideInfo.BlockType[gr][ch] === 2 && frame.sideInfo.MixedBlockFlag[gr][ch] === 0) {
              return;
            }
            var sblim = 32;
            if (frame.sideInfo.WinSwitchFlag[gr][ch] === 1 && frame.sideInfo.BlockType[gr][ch] === 2 && frame.sideInfo.MixedBlockFlag[gr][ch] === 1) {
              sblim = 2;
            }
            for (var sb = 1; sb < sblim; sb++) {
              for (var i3 = 0; i3 < 8; i3++) {
                var li = 18 * sb - 1 - i3;
                var ui = 18 * sb + i3;
                var lb = frame.mainData.Is[gr][ch][li] * cs[i3] - frame.mainData.Is[gr][ch][ui] * ca[i3];
                var ub = frame.mainData.Is[gr][ch][ui] * cs[i3] + frame.mainData.Is[gr][ch][li] * ca[i3];
                frame.mainData.Is[gr][ch][li] = lb;
                frame.mainData.Is[gr][ch][ui] = ub;
              }
            }
          };
          frame.hybridSynthesis = function(gr, ch) {
            for (var sb = 0; sb < 32; sb++) {
              var bt = frame.sideInfo.BlockType[gr][ch];
              if (frame.sideInfo.WinSwitchFlag[gr][ch] === 1 && frame.sideInfo.MixedBlockFlag[gr][ch] === 1 && sb < 2) {
                bt = 0;
              }
              var inData = new Float32Array(18);
              for (var i3 = 0; i3 < 18; i3++) {
                inData[i3] = frame.mainData.Is[gr][ch][sb * 18 + i3];
              }
              var rawout = Imdct.Win(inData, bt);
              for (var i3 = 0; i3 < 18; i3++) {
                frame.mainData.Is[gr][ch][sb * 18 + i3] = rawout[i3] + frame.store[ch][sb][i3];
                frame.store[ch][sb][i3] = rawout[i3 + 18];
              }
            }
          };
          frame.frequencyInversion = function(gr, ch) {
            for (var sb = 1; sb < 32; sb += 2) {
              for (var i3 = 1; i3 < 18; i3 += 2) {
                frame.mainData.Is[gr][ch][sb * 18 + i3] = -frame.mainData.Is[gr][ch][sb * 18 + i3];
              }
            }
          };
          frame.stereo = function(gr) {
            if (frame.header.useMSStereo()) {
              var i3 = 1;
              if (frame.sideInfo.Count1[gr][0] > frame.sideInfo.Count1[gr][1]) {
                i3 = 0;
              }
              var max_pos = frame.sideInfo.Count1[gr][i3];
              const invSqrt2 = Math.SQRT2 / 2;
              for (var i3 = 0; i3 < max_pos; i3++) {
                var left = (frame.mainData.Is[gr][0][i3] + frame.mainData.Is[gr][1][i3]) * invSqrt2;
                var right = (frame.mainData.Is[gr][0][i3] - frame.mainData.Is[gr][1][i3]) * invSqrt2;
                frame.mainData.Is[gr][0][i3] = left;
                frame.mainData.Is[gr][1][i3] = right;
              }
            }
            if (frame.header.useIntensityStereo()) {
              var sfreq = frame.header.samplingFrequency();
              if (frame.sideInfo.WinSwitchFlag[gr][0] === 1 && frame.sideInfo.BlockType[gr][0] === 2) {
                if (frame.sideInfo.MixedBlockFlag[gr][0] !== 0) {
                  for (var sfb = 0; sfb < 8; sfb++) {
                    if (consts.SfBandIndicesSet[sfreq].L[sfb] >= frame.sideInfo.Count1[gr][1]) {
                      frame.stereoProcessIntensityLong(gr, sfb);
                    }
                  }
                  for (var sfb = 3; sfb < 12; sfb++) {
                    if (consts.SfBandIndicesSet[sfreq].S[sfb] * 3 >= frame.sideInfo.Count1[gr][1]) {
                      frame.stereoProcessIntensityShort(gr, sfb);
                    }
                  }
                } else {
                  for (var sfb = 0; sfb < 12; sfb++) {
                    if (consts.SfBandIndicesSet[sfreq].S[sfb] * 3 >= frame.sideInfo.Count1[gr][1]) {
                      frame.stereoProcessIntensityShort(gr, sfb);
                    }
                  }
                }
              } else {
                for (var sfb = 0; sfb < 21; sfb++) {
                  if (consts.SfBandIndicesSet[sfreq].L[sfb] >= frame.sideInfo.Count1[gr][1]) {
                    frame.stereoProcessIntensityLong(gr, sfb);
                  }
                }
              }
            }
          };
          frame.stereoProcessIntensityLong = function(gr, sfb) {
            var is_ratio_l = 0;
            var is_ratio_r = 0;
            var is_pos = frame.mainData.ScalefacL[gr][0][sfb];
            if (is_pos < 7) {
              var sfreq = frame.header.samplingFrequency().value;
              var sfb_start = consts.SfBandIndicesSet[sfreq].L[sfb];
              var sfb_stop = consts.SfBandIndicesSet[sfreq].L[sfb + 1];
              if (is_pos === 6) {
                is_ratio_l = 1;
                is_ratio_r = 0;
              } else {
                is_ratio_l = isRatios[is_pos] / (1 + isRatios[is_pos]);
                is_ratio_r = 1 / (1 + isRatios[is_pos]);
              }
              for (var i3 = sfb_start; i3 < sfb_stop; i3++) {
                frame.mainData.Is[gr][0][i3] *= is_ratio_l;
                frame.mainData.Is[gr][1][i3] *= is_ratio_r;
              }
            }
          };
          frame.stereoProcessIntensityShort = function(gr, sfb) {
            var is_ratio_l = 0;
            var is_ratio_r = 0;
            var sfreq = frame.header.samplingFrequency().value;
            var win_len = consts.SfBandIndicesSet[sfreq].S[sfb + 1] - consts.SfBandIndicesSet[sfreq].S[sfb];
            for (var win = 0; win < 3; win++) {
              var is_pos = frame.mainData.ScalefacS[gr][0][sfb][win];
              if (is_pos < 7) {
                var sfb_start = consts.SfBandIndicesSet[sfreq].S[sfb] * 3 + win_len * win;
                var sfb_stop = sfb_start + win_len;
                if (is_pos === 6) {
                  is_ratio_l = 1;
                  is_ratio_r = 0;
                } else {
                  is_ratio_l = isRatios[is_pos] / (1 + isRatios[is_pos]);
                  is_ratio_r = 1 / (1 + isRatios[is_pos]);
                }
                for (var i3 = sfb_start; i3 < sfb_stop; i3++) {
                  frame.mainData.Is[gr][0][i3] *= is_ratio_l;
                  frame.mainData.Is[gr][1][i3] *= is_ratio_r;
                }
              }
            }
          };
          frame.requantize = function(gr, ch) {
            var sfreq = frame.header.samplingFrequency().value;
            if (frame.sideInfo.WinSwitchFlag[gr][ch] === 1 && frame.sideInfo.BlockType[gr][ch] === 2) {
              if (frame.sideInfo.MixedBlockFlag[gr][ch] !== 0) {
                var sfb = 0;
                var next_sfb = consts.SfBandIndicesSet[sfreq].L[sfb + 1];
                for (var i3 = 0; i3 < 36; i3++) {
                  if (i3 === next_sfb) {
                    sfb++;
                    next_sfb = consts.SfBandIndicesSet[sfreq].L[sfb + 1];
                  }
                  frame.requantizeProcessLong(gr, ch, i3, sfb);
                }
                sfb = 3;
                next_sfb = consts.SfBandIndicesSet[sfreq].S[sfb + 1] * 3;
                var win_len = consts.SfBandIndicesSet[sfreq].S[sfb + 1] - consts.SfBandIndicesSet[sfreq].S[sfb];
                for (var i3 = 36; i3 < int(f.sideInfo.Count1[gr][ch]); ) {
                  if (i3 === next_sfb) {
                    sfb++;
                    next_sfb = consts.SfBandIndicesSet[sfreq].S[sfb + 1] * 3;
                    win_len = consts.SfBandIndicesSet[sfreq].S[sfb + 1] - consts.SfBandIndicesSet[sfreq].S[sfb];
                  }
                  for (var win = 0; win < 3; win++) {
                    for (var j3 = 0; j3 < win_len; j3++) {
                      frame.requantizeProcessShort(gr, ch, i3, sfb, win);
                      i3++;
                    }
                  }
                }
              } else {
                var sfb = 0;
                var next_sfb = consts.SfBandIndicesSet[sfreq].S[sfb + 1] * 3;
                var win_len = consts.SfBandIndicesSet[sfreq].S[sfb + 1] - consts.SfBandIndicesSet[sfreq].S[sfb];
                for (var i3 = 0; i3 < frame.sideInfo.Count1[gr][ch]; ) {
                  if (i3 === next_sfb) {
                    sfb++;
                    next_sfb = consts.SfBandIndicesSet[sfreq].S[sfb + 1] * 3;
                    win_len = consts.SfBandIndicesSet[sfreq].S[sfb + 1] - consts.SfBandIndicesSet[sfreq].S[sfb];
                  }
                  for (var win = 0; win < 3; win++) {
                    for (var j3 = 0; j3 < win_len; j3++) {
                      frame.requantizeProcessShort(gr, ch, i3, sfb, win);
                      i3++;
                    }
                  }
                }
              }
            } else {
              var sfb = 0;
              var next_sfb = consts.SfBandIndicesSet[sfreq].L[sfb + 1];
              for (var i3 = 0; i3 < frame.sideInfo.Count1[gr][ch]; i3++) {
                if (i3 === next_sfb) {
                  sfb++;
                  next_sfb = consts.SfBandIndicesSet[sfreq].L[sfb + 1];
                }
                frame.requantizeProcessLong(gr, ch, i3, sfb);
              }
            }
          };
          frame.requantizeProcessLong = function(gr, ch, is_pos, sfb) {
            var sf_mult = 0.5;
            if (frame.sideInfo.ScalefacScale[gr][ch] !== 0) {
              sf_mult = 1;
            }
            var pf_x_pt = frame.sideInfo.Preflag[gr][ch] * pretab[sfb];
            var idx = -(sf_mult * (frame.mainData.ScalefacL[gr][ch][sfb] + pf_x_pt)) + 0.25 * (frame.sideInfo.GlobalGain[gr][ch] - 210);
            var tmp1 = Math.pow(2, idx);
            var tmp2 = 0;
            if (frame.mainData.Is[gr][ch][is_pos] < 0) {
              tmp2 = -powtab34[-frame.mainData.Is[gr][ch][is_pos]];
            } else {
              tmp2 = powtab34[frame.mainData.Is[gr][ch][is_pos]];
            }
            frame.mainData.Is[gr][ch][is_pos] = tmp1 * tmp2;
          };
          frame.requantizeProcessShort = function(gr, ch, is_pos, sfb, win) {
            var sf_mult = 0.5;
            if (frame.sideInfo.ScalefacScale[gr][ch] !== 0) {
              sf_mult = 1;
            }
            var idx = -(sf_mult * frame.mainData.ScalefacS[gr][ch][sfb][win]) + 0.25 * (frame.sideInfo.GlobalGain[gr][ch] - 210 - 8 * frame.sideInfo.SubblockGain[gr][ch][win]);
            var tmp1 = Math.pow(2, idx);
            var tmp2 = 0;
            if (frame.mainData.Is[gr][ch][is_pos] < 0) {
              tmp2 = -powtab34[-frame.mainData.Is[gr][ch][is_pos]];
            } else {
              tmp2 = powtab34[frame.mainData.Is[gr][ch][is_pos]];
            }
            frame.mainData.Is[gr][ch][is_pos] = tmp1 * tmp2;
          };
          frame.reorder = function(gr, ch) {
            var re = new Float32Array(consts.SamplesPerGr);
            var sfreq = frame.header.samplingFrequency().value;
            if (frame.sideInfo.WinSwitchFlag[gr][ch] === 1 && frame.sideInfo.BlockType[gr][ch] == 2) {
              var sfb = 0;
              if (frame.sideInfo.MixedBlockFlag[gr][ch] !== 0) {
                sfb = 3;
              }
              var next_sfb = consts.SfBandIndicesSet[sfreq].S[sfb + 1] * 3;
              var win_len = consts.SfBandIndicesSet[sfreq].S[sfb + 1] - consts.SfBandIndicesSet[sfreq].S[sfb];
              var i3 = 36;
              if (sfb === 0) {
                i3 = 0;
              }
              for (; i3 < consts.SamplesPerGr; ) {
                if (i3 === next_sfb) {
                  var j3 = 3 * consts.SfBandIndicesSet[sfreq].S[sfb];
                  for (var s = 0; s < 3 * win_len; s++) {
                    frame.mainData.Is[gr][ch][j3 + s] = re[s];
                  }
                  if (i3 >= frame.sideInfo.Count1[gr][ch]) {
                    return;
                  }
                  sfb++;
                  next_sfb = consts.SfBandIndicesSet[sfreq].S[sfb + 1] * 3;
                  win_len = consts.SfBandIndicesSet[sfreq].S[sfb + 1] - consts.SfBandIndicesSet[sfreq].S[sfb];
                }
                for (var win = 0; win < 3; win++) {
                  for (j3 = 0; j3 < win_len; j3++) {
                    re[j3 * 3 + win] = frame.mainData.Is[gr][ch][i3];
                    i3++;
                  }
                }
              }
              var j3 = 3 * consts.SfBandIndicesSet[sfreq].S[12];
              for (var s = 0; s < 3 * win_len; s++) {
                frame.mainData.Is[gr][ch][j3 + s] = re[s];
              }
            }
          };
          frame.subbandSynthesis = function(gr, ch, out) {
            var u_vec = new Float32Array(512);
            var s_vec = new Float32Array(32);
            var nch = frame.header.numberOfChannels();
            for (var ss = 0; ss < 18; ss++) {
              frame.v_vec[ch].set(frame.v_vec[ch].slice(0, 1024 - 64), 64);
              var d = frame.mainData.Is[gr][ch];
              for (var i3 = 0; i3 < 32; i3++) {
                s_vec[i3] = d[i3 * 18 + ss];
              }
              for (var i3 = 0; i3 < 64; i3++) {
                var sum = 0;
                for (var j3 = 0; j3 < 32; j3++) {
                  sum += synthNWin[i3][j3] * s_vec[j3];
                }
                frame.v_vec[ch][i3] = sum;
              }
              var v = frame.v_vec[ch];
              for (var i3 = 0; i3 < 512; i3 += 64) {
                u_vec.set(v.slice(i3 << 1 >>> 0, (i3 << 1 >>> 0) + 32), i3);
                u_vec.set(v.slice((i3 << 1 >>> 0) + 96, (i3 << 1 >>> 0) + 128), i3 + 32);
              }
              for (var i3 = 0; i3 < 512; i3++) {
                u_vec[i3] *= synthDtbl[i3];
              }
              for (var i3 = 0; i3 < 32; i3++) {
                var sum = 0;
                for (var j3 = 0; j3 < 512; j3 += 32) {
                  sum += u_vec[j3 + i3];
                }
                var samp = sum * 32767;
                if (samp > 32767) {
                  samp = 32767;
                } else if (samp < -32767) {
                  samp = -32767;
                }
                var s = samp;
                var idx;
                if (nch === 1) {
                  idx = 2 * (32 * ss + i3);
                } else {
                  idx = 4 * (32 * ss + i3);
                }
                if (ch === 0) {
                  out[idx] = s;
                  out[idx + 1] = s >>> 8 >>> 0;
                } else {
                  out[idx + 2] = s;
                  out[idx + 3] = s >>> 8 >>> 0;
                }
              }
            }
            return out;
          };
          frame.samplingFrequency = function() {
            return frame.header.samplingFrequency().Int();
          };
          return frame;
        },
        readCRC: function(source) {
          var result = source.readFull(2);
          if (result.err) {
            return {
              err: result.err
            };
          }
          var buf = result.buf;
          if (buf.byteLength < 2) {
            return "mp3: error at readCRC";
          }
        },
        read: function(source, position2, prev) {
          var rr = Frameheader.read(source, position2);
          if (rr.err) {
            return {
              f: null,
              position: 0,
              err: rr.err
            };
          }
          var pos = rr.position;
          var fh = rr.h;
          if (fh.protectionBit() === 0) {
            var err2 = Frame.readCRC(source);
            if (typeof err2 !== "undefined") {
              return {
                f: null,
                position: 0,
                err: err2
              };
            }
          }
          if (fh.id() !== consts.Version1) {
            return {
              f: null,
              position: 0,
              err: "mp3: only MPEG version 1 (want " + consts.Version1 + "; got " + fh.id() + ") is supported"
            };
          }
          if (fh.layer() !== consts.Layer3) {
            return {
              f: null,
              position: 0,
              err: "mp3: only layer3 (want " + consts.Version1 + "; got " + fh.layer() + ") is supported"
            };
          }
          var result = Sideinfo.read(source, fh, pos);
          if (result.err) {
            return {
              f: null,
              position: 0,
              err: result.err
            };
          }
          var si = result.v;
          var prevM = null;
          if (prev) {
            prevM = prev.mainDataBits;
          }
          result = Maindata.read(source, prevM, fh, si);
          if (result.err) {
            return {
              f: null,
              position: 0,
              err: result.err
            };
          }
          var f2 = Frame.createNew(fh, si, result.v, result.bits);
          if (prev) {
            f2.store = prev.store;
            f2.v_vec = prev.v_vec;
          }
          return {
            f: f2,
            position: pos,
            err: null
          };
        }
      };
      module.exports = Frame;
    }
  });

  // node_modules/js-mp3/src/decode.js
  var require_decode = __commonJS({
    "node_modules/js-mp3/src/decode.js"(exports, module) {
      var Frame = require_frame();
      var util = require_util();
      var consts = require_consts();
      var Frameheader = require_frameheader();
      var invalidLength = -1;
      var Mp3 = {
        // Create new source object with specified ArrayBuffer
        newSource: function(buf) {
          var source = {
            buf,
            pos: 0
          };
          source.seek = function(position2) {
            if (position2 < 0 || position2 > source.buf.byteLength) {
              return {
                err: "position not correct"
              };
            }
            source.pos = position2;
            return {
              pos: source.pos
            };
          };
          source.readFull = function(length) {
            try {
              var l = Math.min(source.buf.byteLength - source.pos, length);
              var buf2 = new Uint8Array(source.buf, source.pos, l);
              source.pos += buf2.byteLength;
              return {
                buf: buf2,
                err: null
              };
            } catch (e) {
              return {
                buf: null,
                err: e.toString()
              };
            }
          };
          source.getPos = function() {
            if (source.pos > 3) {
              return source.pos - 3;
            }
            return source.pos;
          };
          source.skipTags = function() {
            var result = source.readFull(3);
            if (result.err) {
              return {
                err: result.err
              };
            }
            var buf2 = result.buf;
            var t = String.fromCharCode.apply(null, buf2);
            switch (t) {
              case "TAG":
                result = source.readFull(125);
                if (result.err) {
                  return {
                    err: result.err
                  };
                }
                buf2 = result.buf;
                break;
              case "ID3":
                result = source.readFull(3);
                if (result.err) {
                  return {
                    err: result.err
                  };
                }
                result = source.readFull(4);
                if (result.err) {
                  return {
                    err: result.err
                  };
                }
                buf2 = result.buf;
                if (buf2.byteLength !== 4) {
                  return {
                    err: "data not enough."
                  };
                }
                var size = buf2[0] >>> 0 << 21 >>> 0 | buf2[1] >>> 0 << 14 >>> 0 | buf2[2] >>> 0 << 7 >>> 0 | buf2[3] >>> 0;
                result = source.readFull(size);
                if (result.err) {
                  return {
                    err: result.err
                  };
                }
                buf2 = result.buf;
                break;
              default:
                source.unread(buf2);
                break;
            }
            return {};
          };
          source.unread = function(buf2) {
            source.pos -= buf2.byteLength;
          };
          source.rewind = function() {
            source.pos = 0;
          };
          return source;
        },
        newDecoder: function(buf) {
          var s = Mp3.newSource(buf);
          var decoder = {
            source: s,
            sampleRate: 0,
            frame: null,
            frameStarts: [],
            buf: null,
            pos: 0,
            length: invalidLength
          };
          decoder.readFrame = function() {
            var result2 = Frame.read(decoder.source, decoder.source.pos, decoder.frame);
            if (result2.err) {
              return {
                err: result2.err
              };
            }
            decoder.frame = result2.f;
            var pcm_buf = decoder.frame.decode();
            decoder.buf = util.concatBuffers(decoder.buf, pcm_buf);
            return {};
          };
          decoder.decode = function() {
            var result2;
            while (true) {
              result2 = decoder.readFrame();
              if (result2.err) {
                break;
              }
            }
            return decoder.buf;
          };
          decoder.ensureFrameStartsAndLength = function() {
            if (decoder.length !== invalidLength) {
              return {};
            }
            var pos = decoder.source.pos;
            decoder.source.rewind();
            var r2 = decoder.source.skipTags();
            if (r2.err) {
              return {
                err: r2.err
              };
            }
            var l = 0;
            while (true) {
              var result2 = Frameheader.read(decoder.source, decoder.source.pos);
              if (result2.err) {
                if (result2.err.toString().indexOf("UnexpectedEOF") > -1) {
                  break;
                }
                return {
                  err: result2.err
                };
              }
              decoder.frameStarts.push(result2.position);
              l += consts.BytesPerFrame;
              result2 = decoder.source.readFull(result2.h.frameSize() - 4);
              if (result2.err) {
                break;
              }
            }
            decoder.length = l;
            var result2 = decoder.source.seek(pos);
            if (result2.err) {
              return result2;
            }
            return {};
          };
          var r = s.skipTags();
          if (r && r.err) {
            return null;
          }
          var result = decoder.readFrame();
          if (result.err) {
            return null;
          }
          decoder.sampleRate = decoder.frame.samplingFrequency();
          result = decoder.ensureFrameStartsAndLength();
          if (result.err) {
            return null;
          }
          return decoder;
        }
      };
      module.exports = Mp3;
    }
  });

  // node_modules/js-mp3/index.js
  var require_js_mp3 = __commonJS({
    "node_modules/js-mp3/index.js"(exports, module) {
      var Mp3 = require_decode();
      module.exports = Mp3;
    }
  });

  // src/host/premiere.js
  var AUDIO = /\.(wav|wave|aif|aiff|mp3)$/i;
  var STILL = /\.(png|jpe?g|tiff?|psd|gif|bmp|webp)$/i;
  var TAG = "intime";
  var BATCH = 45;
  var CLIP = 1;
  var TRANSITION = 2;
  function premiereHost(ppro, fs) {
    const tt = (n) => ppro.TickTime.createWithTicks(String(Math.round(n)));
    const num = (t) => Number(t.ticks);
    const media = /* @__PURE__ */ new Map();
    let live = null;
    function mutate(project, label, build) {
      let ok = false;
      project.lockedAccess(() => {
        ok = project.executeTransaction((tx) => build((a) => tx.addAction(a)), label);
      });
      if (ok === false) throw new Error("Premiere ha rifiutato la modifica.");
    }
    async function mediaOf(item) {
      const pi = await item.getProjectItem();
      if (!pi) return {};
      const id = pi.getId();
      if (!media.has(id)) {
        const info = { id };
        try {
          const c = ppro.ClipProjectItem.cast(pi);
          info.path = await c.getMediaFilePath();
          const m = await c.getMedia();
          info.end = num(m.getDuration ? m.getDuration() : await m.duration);
        } catch (e) {
        }
        media.set(id, info);
      }
      return media.get(id);
    }
    const itemsOf = (project, track, type) => {
      let list = [];
      project.lockedAccess(() => {
        list = track.getTrackItems(type, false) || [];
      });
      return list;
    };
    async function readTrack(project, track, index, objects) {
      const trans = itemsOf(project, track, TRANSITION);
      const spans = await Promise.all(trans.map(async (t) => [num(await t.getStartTime()), num(await t.getEndTime())]));
      const items = await Promise.all(itemsOf(project, track, CLIP).map(async (o) => {
        const [s, e, i, u, speed, name, selected, m] = await Promise.all([
          o.getStartTime(),
          o.getEndTime(),
          o.getInPoint(),
          o.getOutPoint(),
          o.getSpeed(),
          o.getName(),
          o.getIsSelected(),
          mediaOf(o)
        ]);
        const it = { start: num(s), end: num(e), in: num(i), out: num(u), speed, name, selected, path: m.path || "", mediaId: m.id };
        it.still = STILL.test(it.path) || !it.path;
        it.mediaEnd = it.still ? null : m.end;
        it.transStart = spans.some(([a, b]) => a <= it.start && b >= it.start);
        it.transEnd = spans.some(([a, b]) => a <= it.end && b >= it.end);
        objects.set(it, o);
        return it;
      }));
      return { index, items };
    }
    async function snapshot() {
      const project = await ppro.Project.getActiveProject();
      const sequence = project && await project.getActiveSequence();
      if (!sequence) {
        live = null;
        return null;
      }
      const objects = /* @__PURE__ */ new Map();
      const [tpf, end, nv, na] = await Promise.all([sequence.getTimebase(), sequence.getEndTime(), sequence.getVideoTrackCount(), sequence.getAudioTrackCount()]);
      const read = (n, get) => Promise.all(Array.from({ length: n }, async (_, i) => readTrack(project, await get(i), i, objects)));
      const video = await read(nv, (i) => sequence.getVideoTrack(i));
      const audio = await read(na, (i) => sequence.getAudioTrack(i));
      live = { project, sequence, objects };
      return { id: sequence.guid.toString(), name: sequence.name, tpf: Number(tpf), end: num(end), video, audio };
    }
    const need = () => {
      if (!live) throw new Error("Apri una sequenza in Premiere.");
      return live;
    };
    return {
      name: "premiere",
      snapshot,
      canRead: (path) => AUDIO.test(path),
      async playhead() {
        return live ? num(await live.sequence.getPlayerPosition()) : 0;
      },
      async seek(ticks) {
        await need().sequence.setPlayerPosition(tt(Math.max(0, ticks)));
      },
      async readFile(path) {
        const plain = path.replace(/^\\\\\?\\(UNC\\)?/, (m, unc) => unc ? "\\\\" : "");
        let raw;
        try {
          raw = await fs.readFile(plain);
        } catch (e) {
          if (!plain.includes("\\")) throw e;
          raw = await fs.readFile(plain.replace(/\\/g, "/"));
        }
        const src = raw instanceof ArrayBuffer ? new Uint8Array(raw) : new Uint8Array(raw.buffer || raw, raw.byteOffset || 0, raw.byteLength);
        const own = new Uint8Array(src.length);
        own.set(src);
        return own.buffer;
      },
      // Moves edit points. Then reads the sequence back, because only Premiere knows what it really did.
      async trim(trims) {
        const now = await snapshot();
        const { project, objects } = need();
        const find = (cut, it) => {
          if (!it) return null;
          const tr = now.video.find((t) => t.index === cut.track);
          const same = tr && tr.items.find((x) => x.start === it.start && x.end === it.end && x.in === it.in && x.mediaId === it.mediaId);
          if (!same) throw new Error("La sequenza è cambiata nel frattempo: riprova.");
          return objects.get(same);
        };
        const jobs = trims.map(({ cut, to, move }) => ({ cut, to, move, left: find(cut, cut.left), right: find(cut, cut.right) }));
        for (let i = 0; i < jobs.length; i += 20)
          mutate(project, "In Time: tagli sul beat", (add) => {
            for (const j of jobs.slice(i, i + 20)) {
              const l = () => j.left && add(j.left.createSetEndAction(tt(j.to)));
              const r = () => j.right && add(j.right.createSetStartAction(tt(j.to)));
              if (j.move < 0) {
                l();
                r();
              } else {
                r();
                l();
              }
            }
          });
        const after = await snapshot();
        const wrong = jobs.filter(({ cut, to, move }) => {
          const items = after.video.find((t) => t.index === cut.track).items;
          const near = (a, b) => Math.abs(a - b) < after.tpf / 2;
          const l = !cut.left || items.some((x) => near(x.end, to) && x.mediaId === cut.left.mediaId);
          const r = !cut.right || items.some((x) => near(x.start, to) && x.mediaId === cut.right.mediaId && (x.still || near(x.in, cut.right.in + move)));
          return !(l && r);
        }).map((j) => j.cut);
        return { state: after, wrong, undoSteps: Math.ceil(jobs.length / 20) };
      },
      async clearMarkers() {
        const { project, sequence } = need();
        const markers = await ppro.Markers.getMarkers(sequence);
        let ours = [];
        project.lockedAccess(() => {
          ours = markers.getMarkers().filter((m) => m.getComments() === TAG);
        });
        for (let i = 0; i < ours.length; i += BATCH)
          mutate(project, "In Time: togli marker", (add) => ours.slice(i, i + BATCH).forEach((m) => add(markers.createRemoveMarkerAction(m))));
        return ours.length;
      },
      // list: [{ ticks, name, color }]
      async addMarkers(list) {
        const { project, sequence } = need();
        const markers = await ppro.Markers.getMarkers(sequence);
        for (let i = 0; i < list.length; i += BATCH)
          mutate(project, "In Time: marker", (add) => list.slice(i, i + BATCH).forEach((m) => add(markers.createAddMarkerAction(m.name, ppro.Marker.MARKER_TYPE_COMMENT, tt(m.ticks), tt(0), TAG))));
        const color = new Map(list.map((m) => [m.name, m.color]));
        let mine = [];
        project.lockedAccess(() => {
          mine = markers.getMarkers().filter((m) => m.getComments() === TAG);
        });
        for (let i = 0; i < mine.length; i += BATCH)
          mutate(project, "In Time: colori dei marker", (add) => mine.slice(i, i + BATCH).forEach((m) => add(m.createSetColorByIndexAction(color.get(m.getName()) ?? 0))));
        return mine.length;
      }
    };
  }

  // src/core/decode.js
  var import_js_mp3 = __toESM(require_js_mp3(), 1);
  var pause = () => new Promise((r) => setTimeout(r, 0));
  var Mono = class {
    constructor(sr, frames) {
      this.k = Math.max(1, Math.round(sr / 22050));
      this.sr = sr / this.k;
      this.out = new Float32Array(Math.ceil(frames / this.k) + 1);
      this.n = 0;
      this.acc = 0;
      this.c = 0;
    }
    push(v) {
      this.acc += v;
      if (++this.c === this.k) {
        if (this.n === this.out.length) {
          const bigger = new Float32Array(this.out.length * 2);
          bigger.set(this.out);
          this.out = bigger;
        }
        this.out[this.n++] = this.acc / this.k;
        this.acc = 0;
        this.c = 0;
      }
    }
    done() {
      return { sr: this.sr, samples: this.out.subarray(0, this.n), duration: this.n / this.sr };
    }
  };
  var tag = (dv, p) => String.fromCharCode(dv.getUint8(p), dv.getUint8(p + 1), dv.getUint8(p + 2), dv.getUint8(p + 3));
  async function readPcm(dv, { start, bytes, ch, bits, float, sr, le }, progress) {
    const w = bits >> 3, frame = w * ch;
    const frames = Math.floor(Math.min(bytes, dv.byteLength - start) / frame);
    let get;
    if (float && bits === 32) get = (p) => dv.getFloat32(p, le);
    else if (float && bits === 64) get = (p) => dv.getFloat64(p, le);
    else if (bits === 16) get = (p) => dv.getInt16(p, le) / 32768;
    else if (bits === 24) get = le ? (p) => (dv.getInt8(p + 2) * 65536 + dv.getUint16(p, true)) / 8388608 : (p) => (dv.getInt16(p) * 256 + dv.getUint8(p + 2)) / 8388608;
    else if (bits === 32) get = (p) => dv.getInt32(p, le) / 2147483648;
    else if (bits === 8) get = le ? (p) => (dv.getUint8(p) - 128) / 128 : (p) => dv.getInt8(p) / 128;
    else throw new Error(`Formato audio a ${bits} bit non supportato.`);
    const m = new Mono(sr, frames);
    for (let i = 0, p = start; i < frames; i++, p += frame) {
      let s = 0;
      for (let c = 0; c < ch; c++) s += get(p + c * w);
      m.push(s / ch);
      if ((i & 524287) === 524287) {
        progress(i / frames);
        await pause();
      }
    }
    return m.done();
  }
  function parseWav(dv) {
    let p = 12, f2 = null;
    while (p + 8 <= dv.byteLength) {
      const id = tag(dv, p), size = dv.getUint32(p + 4, true);
      if (id === "fmt ") {
        let code = dv.getUint16(p + 8, true);
        if (code === 65534) code = dv.getUint16(p + 32, true);
        if (code !== 1 && code !== 3) throw new Error("Questo WAV è compresso: esportalo in PCM.");
        f2 = { ch: dv.getUint16(p + 10, true), sr: dv.getUint32(p + 12, true), bits: dv.getUint16(p + 22, true), float: code === 3, le: true };
      } else if (id === "data" && f2) return { ...f2, start: p + 8, bytes: size };
      p += 8 + size + (size & 1);
    }
    throw new Error("WAV danneggiato: mancano i dati audio.");
  }
  function parseAiff(dv) {
    let p = 12, f2 = null, data = null;
    const aifc = tag(dv, 8) === "AIFC";
    while (p + 8 <= dv.byteLength) {
      const id = tag(dv, p), size = dv.getUint32(p + 4);
      if (id === "COMM") {
        const exp = (dv.getUint16(p + 16) & 32767) - 16383;
        const sr = dv.getUint32(p + 18) * 2 ** (exp - 31);
        const comp = aifc ? tag(dv, p + 26) : "NONE";
        if (!["NONE", "sowt", "fl32", "FL32"].includes(comp)) throw new Error("Questo AIFF è compresso: esportalo in WAV.");
        f2 = { ch: dv.getUint16(p + 8), bits: dv.getUint16(p + 14), sr, float: /fl32/i.test(comp), le: comp === "sowt" };
      } else if (id === "SSND") data = { start: p + 16 + dv.getUint32(p + 8), bytes: size - 8 };
      p += 8 + size + (size & 1);
    }
    if (!f2 || !data) throw new Error("AIFF danneggiato: mancano i dati audio.");
    return { ...f2, ...data };
  }
  function mp3Delay(u8) {
    let p = 0;
    if (u8[0] === 73 && u8[1] === 68 && u8[2] === 51)
      p = 10 + (u8[6] << 21 | u8[7] << 14 | u8[8] << 7 | u8[9]);
    for (const end = Math.min(p + 4096, u8.length - 200); p < end; p++) {
      const s = String.fromCharCode(u8[p], u8[p + 1], u8[p + 2], u8[p + 3]);
      if (s !== "Xing" && s !== "Info") continue;
      const flags = u8[p + 7];
      const q = p + 8 + (flags & 1 ? 4 : 0) + (flags & 2 ? 4 : 0) + (flags & 4 ? 100 : 0) + (flags & 8 ? 4 : 0);
      const enc = u8[q + 21] << 4 | u8[q + 22] >> 4;
      return 1152 + (enc > 0 && enc < 3e3 ? enc + 529 : 0);
    }
    return 0;
  }
  async function readMp3(buf, progress) {
    const dec = import_js_mp3.default.newDecoder(buf);
    if (!dec) throw new Error("Non riesco a leggere questo MP3: prova con un WAV.");
    let skip = mp3Delay(new Uint8Array(buf));
    const m = new Mono(dec.sampleRate, dec.length / 4);
    for (let i = 0; ; i++) {
      const b = dec.buf;
      if (b) {
        const u = b instanceof ArrayBuffer ? new Uint8Array(b) : b;
        const dv = new DataView(u.buffer, u.byteOffset, u.byteLength);
        for (let p = 0; p + 4 <= u.byteLength; p += 4) {
          if (skip > 0) {
            skip--;
            continue;
          }
          m.push((dv.getInt16(p, true) + dv.getInt16(p + 2, true)) / 65536);
        }
      }
      dec.buf = null;
      if (dec.readFrame().err) break;
      if (i % 60 === 59) {
        progress(dec.source.pos / buf.byteLength);
        await pause();
      }
    }
    return m.done();
  }
  async function decodeAudio(buf, progress = () => {
  }) {
    const dv = new DataView(buf);
    if (dv.byteLength < 64) throw new Error("Il file audio è vuoto.");
    const id = tag(dv, 0);
    if (id === "RIFF" || id === "RF64") return readPcm(dv, parseWav(dv), progress);
    if (id === "FORM") return readPcm(dv, parseAiff(dv), progress);
    if (id.startsWith("ID3") || dv.getUint8(0) === 255 && (dv.getUint8(1) & 230) === 226) return readMp3(buf, progress);
    throw new Error("Leggo solo WAV, AIFF e MP3. Esporta la canzone in WAV, oppure scrivi i BPM a mano.");
  }

  // src/core/analyze.js
  var pause2 = () => new Promise((r) => setTimeout(r, 0));
  var N = 1024;
  var HOP = 256;
  function makeFft() {
    const cos = new Float32Array(N / 2), sin = new Float32Array(N / 2), rev = new Uint16Array(N), win = new Float32Array(N);
    for (let i = 0; i < N / 2; i++) {
      cos[i] = Math.cos(2 * Math.PI * i / N);
      sin[i] = -Math.sin(2 * Math.PI * i / N);
    }
    for (let i = 0, j = 0; i < N; i++) {
      rev[i] = j;
      let b = N >> 1;
      while (j & b) {
        j ^= b;
        b >>= 1;
      }
      j |= b;
    }
    for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
    const re = new Float32Array(N), im = new Float32Array(N);
    return (x, at, mag) => {
      for (let i = 0; i < N; i++) {
        re[rev[i]] = (x[at + i] || 0) * win[i];
        im[i] = 0;
      }
      for (let s = 2; s <= N; s <<= 1) {
        const h = s >> 1, step = N / s;
        for (let i = 0; i < N; i += s) for (let k = 0, t = 0; k < h; k++, t += step) {
          const a = i + k, b = a + h;
          const r = re[b] * cos[t] - im[b] * sin[t], q = re[b] * sin[t] + im[b] * cos[t];
          re[b] = re[a] - r;
          im[b] = im[a] - q;
          re[a] += r;
          im[a] += q;
        }
      }
      for (let i = 0; i <= N / 2; i++) mag[i] = Math.log1p(100 * Math.sqrt(re[i] * re[i] + im[i] * im[i]) / N);
    };
  }
  async function onsets(x, sr, progress) {
    const fft = makeFft(), frames = Math.max(0, Math.floor((x.length - N) / HOP));
    const all = new Float32Array(frames);
    let prev = new Float32Array(N / 2 + 1), cur = new Float32Array(N / 2 + 1);
    for (let f2 = 0; f2 < frames; f2++) {
      fft(x, f2 * HOP, cur);
      let s = 0;
      for (let k = 1; k <= N / 2; k++) {
        const d = cur[k] - prev[k];
        if (d > 0) s += d;
      }
      all[f2] = f2 ? s : 0;
      [prev, cur] = [cur, prev];
      if (f2 % 1e3 === 999) {
        progress(f2 / frames);
        await pause2();
      }
    }
    let mean = 0;
    for (const v of all) mean += v;
    mean /= frames || 1;
    for (let i = 0; i < frames; i++) all[i] -= mean;
    return all;
  }
  function autocorrelation(env, max) {
    const ac = new Float32Array(max);
    for (let l = 0; l < max; l++) {
      let s = 0;
      for (let i = l; i < env.length; i++) s += env[i] * env[i - l];
      ac[l] = s / (env.length - l);
    }
    const z = ac[0] || 1;
    for (let l = 0; l < max; l++) ac[l] /= z;
    return ac;
  }
  function coarseTempo(env, rate) {
    const ac = autocorrelation(env, Math.min(env.length >> 1, Math.ceil(rate * 7)));
    const at = (lag) => {
      const i = Math.floor(lag), f2 = lag - i;
      return i + 1 < ac.length ? ac[i] * (1 - f2) + ac[i + 1] * f2 : 0;
    };
    const score = (b) => {
      const l = 60 * rate / b;
      return at(l) + at(2 * l) + at(4 * l) + 0.5 * at(8 * l) + 0.5 * at(l / 2);
    };
    let best = 120, top = -Infinity;
    for (let b = 70; b < 180; b += 0.25) {
      const s = score(b);
      if (s > top) {
        top = s;
        best = b;
      }
    }
    return best < 80 ? best * 2 : best >= 160 ? best / 2 : best;
  }
  function pulse(env, rate, bpm) {
    let sum = 0;
    for (const h of [1, 2, 4]) {
      const w = 2 * Math.PI * h * bpm / 60 / rate, c = Math.cos(w), s = Math.sin(w);
      let a = 1, b = 0, re = 0, im = 0;
      for (let i = 0; i < env.length; i++) {
        re += env[i] * a;
        im += env[i] * b;
        const t = a * c - b * s;
        b = a * s + b * c;
        a = t;
      }
      sum += Math.sqrt(re * re + im * im);
    }
    return sum;
  }
  async function fineTempo(env, rate, start) {
    let best = start, top = -1;
    for (const [span, step] of [[0.8, 0.04], [0.05, 5e-3], [6e-3, 1e-3]]) {
      const mid = best;
      for (let b = mid - span; b <= mid + span; b += step) {
        const v = pulse(env, rate, b);
        if (v > top) {
          top = v;
          best = b;
        }
      }
      await pause2();
    }
    for (const r of [Math.round(best), Math.round(best * 2) / 2])
      if (Math.abs(r - best) < 0.06 && pulse(env, rate, r) > 0.985 * top) return r;
    return Math.round(best * 1e3) / 1e3;
  }
  function attacks(x, sr) {
    const B = 64, n = Math.floor(x.length / B), rate = sr / B;
    const full = new Float32Array(n), low = new Float32Array(n);
    const a = 1 - Math.exp(-2 * Math.PI * 140 / sr);
    let l1 = 0, l2 = 0;
    for (let i = 0; i < n; i++) {
      let e = 0, g = 0;
      for (let k = i * B; k < (i + 1) * B; k++) {
        l1 += a * (x[k] - l1);
        l2 += a * (l1 - l2);
        e += x[k] * x[k];
        g += l2 * l2;
      }
      full[i] = Math.log1p(200 * Math.sqrt(e / B));
      low[i] = Math.log1p(200 * Math.sqrt(g / B));
    }
    const rise = (v) => {
      const o = new Float32Array(n);
      for (let i = 4; i < n; i++) o[i] = Math.max(0, v[i] - v[i - 4]);
      return o;
    };
    return { rate, full: rise(full), low: rise(low), level: full };
  }
  function fold(curve, rate, period, from = 0, to = curve.length) {
    const bins = Math.max(8, Math.round(period * rate)), out = new Float32Array(bins);
    for (let i = from; i < to; i++) {
      const ph = i / rate / period % 1;
      out[Math.floor(ph * bins) % bins] += curve[i];
    }
    const sm = new Float32Array(bins);
    for (let i = 0; i < bins; i++) sm[i] = (out[(i + bins - 1) % bins] + 2 * out[i] + out[(i + 1) % bins]) / 4;
    let sum = 0;
    for (const v of sm) sum += v;
    for (let i = 0; i < bins; i++) sm[i] *= bins / (sum || 1);
    return sm;
  }
  var ATTACK_LAG = 4e-3;
  var argmax = (v) => {
    let k = 0;
    for (let i = 1; i < v.length; i++) if (v[i] > v[k]) k = i;
    return k;
  };
  function findPhase(att, bpm) {
    const period = 60 / bpm;
    const f2 = fold(att.full, att.rate, period), g = fold(att.low, att.rate, period);
    const sum = f2.map((v, i) => v + g[i]);
    return (argmax(sum) + 0.5) / sum.length * period - ATTACK_LAG;
  }
  function wander(att, bpm) {
    const half = 30 / bpm, dur = att.full.length / att.rate, parts = Math.min(12, Math.floor(dur / 8));
    let prev = null, pos = 0, lo = 0, hi = 0;
    for (let p = 0; p < parts; p++) {
      const v = fold(att.full, att.rate, half, Math.floor(p * att.full.length / parts), Math.floor((p + 1) * att.full.length / parts));
      const n = v.length;
      if (Math.max(...v) < 1.8) continue;
      if (prev) {
        let best = 0, top = -1;
        for (let k = -(n >> 2); k <= n >> 2; k++) {
          let s = 0;
          for (let i = 0; i < n; i++) s += prev[i] * v[(i + k + n) % n];
          if (s > top) {
            top = s;
            best = k;
          }
        }
        pos += best / n * half;
        lo = Math.min(lo, pos);
        hi = Math.max(hi, pos);
      }
      prev = v;
    }
    return hi - lo;
  }
  function findDownbeat(att, bpm, phase) {
    const period = 60 / bpm, beats = Math.floor((att.full.length / att.rate - phase) / period) - 1;
    const low = [0, 0, 0, 0], change = [0, 0, 0, 0], level = [];
    const cum = new Float64Array(att.level.length + 1);
    for (let i = 0; i < att.level.length; i++) cum[i + 1] = cum[i] + att.level[i];
    for (let b = 0; b < beats; b++) {
      const i = Math.round((phase + b * period) * att.rate), j = Math.round((phase + (b + 1) * period) * att.rate);
      let m = 0;
      for (let k = Math.max(0, i - 6); k <= i + 10; k++) m = Math.max(m, att.low[k] || 0);
      low[b & 3] += m;
      level.push((cum[Math.min(j, cum.length - 1)] - cum[Math.max(0, i)]) / (j - i));
    }
    for (let b = 4; b + 4 <= level.length; b++) {
      const before = (level[b - 1] + level[b - 2] + level[b - 3] + level[b - 4]) / 4;
      const after = (level[b] + level[b + 1] + level[b + 2] + level[b + 3]) / 4;
      change[b & 3] += (after - before) ** 2;
    }
    const norm = (v) => {
      const s = v.reduce((a2, b) => a2 + b, 0) || 1;
      return v.map((x) => x * 4 / s);
    };
    const a = norm(low), c = norm(change);
    return argmax(a.map((v, i) => v + c[i]));
  }
  function waveform(x, sr) {
    const step = Math.round(sr / 100), n = Math.ceil(x.length / step), all = new Float32Array(n), bass = new Float32Array(n);
    const a = 1 - Math.exp(-2 * Math.PI * 150 / sr);
    let l = 0, m = 0, top = 1e-6;
    for (let i = 0; i < n; i++) {
      let p = 0, q = 0;
      for (let k = i * step; k < Math.min(x.length, (i + 1) * step); k++) {
        l += a * (x[k] - l);
        m += a * (l - m);
        p = Math.max(p, Math.abs(x[k]));
        q = Math.max(q, Math.abs(m));
      }
      all[i] = p;
      bass[i] = q;
      top = Math.max(top, p);
    }
    for (let i = 0; i < n; i++) {
      all[i] /= top;
      bass[i] /= top;
    }
    return { rate: sr / step, all, bass };
  }
  async function analyze({ samples, sr, duration }, progress = () => {
  }) {
    const wave = waveform(samples, sr);
    if (duration < 8) return { error: "La canzone è troppo corta per trovare i BPM: scrivili a mano.", wave, duration };
    const env = await onsets(samples, sr, (p) => progress(p * 0.8));
    const rate = sr / HOP;
    const bpm = await fineTempo(env, rate, coarseTempo(env, rate));
    progress(0.9);
    await pause2();
    const att = attacks(samples, sr), phase = findPhase(att, bpm);
    const first = phase + findDownbeat(att, bpm, phase) * 60 / bpm;
    const drift = wander(att, bpm);
    progress(1);
    return { bpm, first, drift, wave, duration };
  }

  // src/core/grid.js
  var TICKS = 254016e6;
  var DIVS = { bar: 4, beat: 1, half: 0.5, step: 0.25 };
  var EPS = 1e-6;
  function partAt(parts, t) {
    let p = parts[0];
    for (const q of parts) if (q.start <= t + EPS) p = q;
    return p;
  }
  var toSong = (p, t) => t - p.start + p.in;
  var toSeq = (p, s) => s - p.in + p.start;
  var beatAt = (g, t) => (toSong(partAt(g.parts, t), t) - g.first) * g.bpm / 60;
  function nearest(g, t, div) {
    const p = partAt(g.parts, t), len = DIVS[div] * 60 / g.bpm;
    return toSeq(p, g.first + Math.round((toSong(p, t) - g.first) / len) * len);
  }
  function lines(g, t0, t1, div) {
    const out = [], d = DIVS[div], len = d * 60 / g.bpm;
    g.parts.forEach((p, i) => {
      const a = Math.max(t0, i ? p.start : -Infinity), b = Math.min(t1, i + 1 < g.parts.length ? g.parts[i + 1].start - EPS : Infinity);
      if (!(a <= b)) return;
      const last = Math.floor((toSong(p, b) - g.first) / len + EPS);
      for (let k = Math.ceil((toSong(p, a) - g.first) / len - EPS); k <= last; k++) out.push({ t: toSeq(p, g.first + k * len), beat: k * d });
    });
    return out;
  }
  function position(beat) {
    const s = Math.floor(beat * 4 + 0.02), bar = Math.floor(s / 16), r = s - bar * 16;
    return { bar: bar + 1, beat: Math.floor(r / 4) + 1, step: r % 4 + 1, index: r };
  }
  function checkFrame(g, frame, tpf, div) {
    const target = Math.round(nearest(g, frame * tpf / TICKS, div) * TICKS / tpf);
    return { target, delta: frame - target };
  }
  function findCuts(tracks, tpf) {
    const cuts = [];
    tracks.forEach((tr) => {
      const items = [...tr.items].sort((a, b) => a.start - b.start);
      items.forEach((it, i) => {
        const prev = items[i - 1], joined = prev && prev.end === it.start;
        cuts.push({ id: `${tr.index}:${it.start}`, track: tr.index, ticks: it.start, frame: Math.round(it.start / tpf), left: joined ? prev : null, right: it, before: prev || null });
        const next = items[i + 1];
        if (!next || next.start !== it.end)
          cuts.push({ id: `${tr.index}:${it.end}`, track: tr.index, ticks: it.end, frame: Math.round(it.end / tpf), left: it, right: null, after: next || null });
      });
    });
    return cuts.sort((a, b) => a.ticks - b.ticks || a.track - b.track);
  }
  function judge(g, cuts, tpf, div, tolerance) {
    const last = cuts.reduce((m, c) => Math.max(m, c.frame), 0);
    return cuts.map((c) => {
      const r = checkFrame(g, c.frame, tpf, div);
      const border = c.frame === 0 && !c.left || c.frame === last && !c.right;
      return { ...c, ...r, off: !border && Math.abs(r.delta) > tolerance };
    });
  }
  function planFixes(cuts, tpf) {
    const edges = /* @__PURE__ */ new Map(), trims = [], refused = [];
    const now = (it) => edges.get(it) || { start: it.start, end: it.end };
    for (const c of cuts) {
      const to = c.target * tpf, move = to - c.ticks;
      const no = (why) => refused.push({ cut: c, why });
      if (!move) continue;
      if (to < 0) {
        no("il beat cade prima dell'inizio della sequenza");
        continue;
      }
      if (c.left && c.left.transEnd || c.right && c.right.transStart) {
        no("c'è una transizione sul taglio");
        continue;
      }
      if ([c.left, c.right].some((i) => i && i.speed !== 1)) {
        no("la clip ha la velocità modificata");
        continue;
      }
      if (c.right && !c.right.still && c.right.in + move < 0) {
        no("la clip a destra non ha altro materiale prima del taglio");
        continue;
      }
      if (c.left && !c.left.still && c.left.mediaEnd != null && c.left.out + move > c.left.mediaEnd) {
        no("la clip a sinistra non ha altro materiale dopo il taglio");
        continue;
      }
      if (c.left && to - now(c.left).start < tpf) {
        no("la clip a sinistra sparirebbe");
        continue;
      }
      if (c.right && now(c.right).end - to < tpf) {
        no("la clip a destra sparirebbe");
        continue;
      }
      if (c.left && !c.right && c.after && to > now(c.after).start) {
        no("coprirebbe la clip successiva");
        continue;
      }
      if (c.right && !c.left && c.before && to < now(c.before).end) {
        no("coprirebbe la clip precedente");
        continue;
      }
      if (c.left) edges.set(c.left, { ...now(c.left), end: to });
      if (c.right) edges.set(c.right, { ...now(c.right), start: to });
      trims.push({ cut: c, from: c.ticks, to, move });
    }
    return { trims, refused };
  }

  // src/core/sha256.js
  function sha256(text) {
    const src = unescape(encodeURIComponent(text)), n = src.length, words = new Uint32Array(((n + 8 >> 6) + 1) * 16);
    for (let i = 0; i < n; i++) words[i >> 2] |= src.charCodeAt(i) << 24 - (i & 3) * 8;
    words[n >> 2] |= 128 << 24 - (n & 3) * 8;
    words[words.length - 1] = n * 8;
    words[words.length - 2] = Math.floor(n / 536870912);
    const K = [], H = [], frac = (x) => (x - Math.floor(x)) * 4294967296 | 0;
    for (let p = 2; K.length < 64; p++) {
      let prime = true;
      for (let d = 2; d * d <= p; d++) if (p % d === 0) {
        prime = false;
        break;
      }
      if (prime) {
        if (H.length < 8) H.push(frac(Math.sqrt(p)));
        K.push(frac(Math.cbrt(p)));
      }
    }
    const w = new Int32Array(64), r = (x, k) => x >>> k | x << 32 - k;
    for (let o = 0; o < words.length; o += 16) {
      let [a, b, c, d, e, f2, g, h] = H;
      for (let i = 0; i < 64; i++) {
        w[i] = i < 16 ? words[o + i] : w[i - 16] + w[i - 7] + (r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ w[i - 15] >>> 3) + (r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ w[i - 2] >>> 10) | 0;
        const t1 = h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + (e & f2 ^ ~e & g) + K[i] + w[i] | 0;
        const t2 = (r(a, 2) ^ r(a, 13) ^ r(a, 22)) + (a & b ^ a & c ^ b & c) | 0;
        h = g;
        g = f2;
        f2 = e;
        e = d + t1 | 0;
        d = c;
        c = b;
        b = a;
        a = t1 + t2 | 0;
      }
      [a, b, c, d, e, f2, g, h].forEach((v, i) => {
        H[i] = H[i] + v | 0;
      });
    }
    return H.map((v) => (v >>> 0).toString(16).padStart(8, "0")).join("");
  }

  // src/shell.js
  var newer = (a, b) => {
    const x = String(a).split(".").map(Number), y = String(b).split(".").map(Number);
    for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
    return false;
  };

  // src/update.js
  var FEED = "https://raw.githubusercontent.com/luigicarmone/intime/main/update/";
  async function checkUpdate(current, feed = FEED) {
    const r = await fetch(`${feed}latest.json?t=${Date.now()}`);
    if (!r.ok) throw new Error("Non riesco a controllare gli aggiornamenti: riprova più tardi.");
    const u = await r.json();
    if (!/^\d+\.\d+\.\d+$/.test(u.version) || !/^[0-9a-f]{64}$/.test(u.sha256)) throw new Error("Aggiornamento non verificabile.");
    return newer(u.version, current) ? u : null;
  }
  async function downloadUpdate(u, feed = FEED) {
    const r = await fetch(`${feed}app-${u.version}.js`);
    if (!r.ok) throw new Error("Download dell'aggiornamento non riuscito: riprova.");
    const code = await r.text();
    if (sha256(code) !== u.sha256) throw new Error("Il file scaricato è danneggiato: riprova.");
    return code;
  }

  // src/tour.js
  var STEPS = [
    [null, "Benvenuto in In Time", "Ti dice quali tagli del video cadono sul beat della canzone e quali no. Sei passaggi e sai usarlo."],
    ["song", "Metti la canzone in timeline", "Trascinala su una traccia audio della sequenza, in WAV, AIFF o MP3. Qui compare il suo nome."],
    ["analyze", "Premi Trova i BPM", "Ascolta la canzone e disegna la griglia: battute, beat e step, come in FL Studio."],
    ["bpm", "Controlla il numero", "Se i BPM sono sbagliati scrivici sopra e premi Invio. ÷2 e ×2 se è la metà o il doppio. L'asta del metronomo è dritta quando sei sul beat."],
    ["time", "Verde va bene, rosso no", "Ogni riga verde è un taglio a tempo. Rosso con +3 vuol dire 3 fotogrammi in ritardo, −1 uno in anticipo. Clicca un taglio per andarci."],
    ["bar", "Correggi, se vuoi", "Correggi tutti sposta sul beat i tagli rossi. Finché non lo premi, In Time non tocca il montaggio. Per annullare: Ctrl+Z in Premiere (Cmd+Z su Mac)."],
    ["openSettings", "Il resto è qui", "Inizio della battuta, tolleranza, marker in Premiere, aggiornamenti. Per rivedere questi passaggi premi Guida."]
  ];
  function makeTour($2, root, onEnd, tween) {
    let at = -1, was = null;
    const glide = (to, animate) => {
      const from = was || { ...to, sx: to.x + 40, y: to.y + 14 };
      was = to;
      const put = (p) => {
        const v = (k) => Math.round(from[k] + (to[k] - from[k]) * p) + "px", spot = $2("spot"), card = $2("card");
        card.style.left = v("x");
        card.style.top = v("y");
        spot.style.display = to.sw ? "block" : "none";
        if (to.sw) {
          const a = from.sw ? from : to, q = (k) => Math.round(a[k] + (to[k] - a[k]) * p) + "px";
          spot.style.left = q("sx");
          spot.style.top = q("sy");
          spot.style.width = q("sw");
          spot.style.height = q("sh");
        }
      };
      if (animate) tween("tour", 320, put);
      else put(1);
    };
    const place = (animate) => {
      if (at < 0) return;
      const [id] = STEPS[at], card = $2("card"), W = root.clientWidth, H = root.clientHeight;
      const w = Math.min(330, W - 20), h = card.offsetHeight || 140;
      card.style.width = w + "px";
      const target = id === "bpm" && !$2("bpm").offsetWidth ? "analyze" : id;
      if (!target) return glide({ x: Math.round((W - w) / 2), y: Math.max(6, Math.round((H - h) / 2)), sx: 0, sy: 0, sw: 0, sh: 0 }, animate === true);
      const o = root.getBoundingClientRect(), r = $2(target).getBoundingClientRect(), p = 5;
      const x = r.left - o.left - p, y = r.top - o.top - p, rw = r.width + 2 * p, rh = r.height + 2 * p;
      let left = x, top = y + rh + 8;
      if (top + h > H - 4) top = y - h - 8;
      if (top < 4) {
        top = Math.max(4, Math.min(H - h - 4, y));
        left = x + rw + 8 + w <= W ? x + rw + 8 : x + rw - w - 14;
      }
      glide({ x: Math.max(8, Math.min(W - w - 8, left)), y: top, sx: x, sy: y, sw: rw, sh: rh }, animate === true);
    };
    const show = (i) => {
      at = i;
      if (i < 0 || i >= STEPS.length) {
        at = -1;
        was = null;
        $2("tour").style.display = "none";
        onEnd();
        return;
      }
      $2("tour").style.display = "block";
      $2("cardT").textContent = STEPS[i][1];
      $2("cardD").textContent = STEPS[i][2];
      $2("cardN").textContent = i ? `${i} di ${STEPS.length - 1}` : "";
      $2("tourNext").textContent = i === 0 ? "Iniziamo" : i === STEPS.length - 1 ? "Ho capito" : "Avanti";
      $2("tourSkip").style.display = i === STEPS.length - 1 ? "none" : "block";
      place(true);
    };
    return { start: () => show(0), next: () => show(at + 1), end: () => show(-1), place, open: () => at >= 0 };
  }

  // src/view/app.html
  var app_default = '<div id="strip"><div id="stripText"></div><div class="btn" id="stripNews">Cosa cambia</div><div class="btn white" id="stripGo">Aggiorna ora</div><div class="btn" id="stripClose">Più tardi</div></div>\n<div id="head1">\n  <canvas id="logo"></canvas><div id="brand">in time</div>\n  <div id="song"><div id="songName">Nessuna canzone</div><div id="songSwap">Cambia</div></div>\n  <div class="pill" id="analyze">Trova i BPM</div>\n  <div class="grow"></div>\n  <div class="link" id="openTour">Guida</div>\n  <div class="link" id="openNews">Novità</div>\n  <div class="link" id="openSettings">Impostazioni</div>\n</div>\n<div id="main">\n  <div id="left">\n    <canvas id="met"></canvas>\n    <div id="bpmRow"><input type="text" id="bpm" value="" placeholder="–"><div id="bpmCap">BPM</div></div>\n    <div id="bpmBtns"><div class="btn" id="halve">÷2</div><div class="btn" id="double">×2</div><div class="btn" id="tap">Tap</div></div>\n  </div>\n  <div id="right">\n    <div id="tools">\n      <div id="pos">–</div><div id="lamps"></div><div id="verdict"></div>\n      <div class="grow"></div>\n      <div class="cap">Tagli su</div>\n      <div class="seg" id="seg"><div class="pick" data-div="bar">Battuta</div><div class="pick" data-div="beat">Beat</div><div class="pick" data-div="half">½</div><div class="pick" data-div="step">Step</div></div>\n      <div class="btn sq" id="zoomOut">−</div><div class="btn sq" id="zoomIn">+</div>\n    </div>\n    <div id="time"><canvas id="cv"></canvas><div id="labels"></div><div id="head"></div><div id="empty"></div></div>\n    <div id="over"><canvas id="overCv"></canvas></div>\n  </div>\n</div>\n<div id="bar">\n  <div id="prog"></div>\n  <div class="btn on" id="prevCut">‹</div><div class="btn on" id="nextCut">›</div>\n  <div id="status"></div>\n  <div class="btn on" id="fixOne">Correggi questo</div>\n  <div class="btn white" id="fixAll">Correggi tutti</div>\n</div>\n\n<div class="pane" id="settings">\n  <div class="paneHead"><div class="h">Impostazioni</div><div class="grow"></div><div class="pill close">Chiudi</div></div>\n  <div class="cols">\n    <div class="col">\n      <div class="set"><div class="t">Inizio della battuta</div><div class="d">Se il numero della battuta cade sul beat sbagliato.</div><div class="ctl"><div class="btn" id="oneBack">Un beat prima</div><div class="btn" id="oneFwd">Un beat dopo</div><div class="btn" id="oneHere">Dove sono ora</div></div></div>\n      <div class="set"><div class="t">Griglia</div><div class="d">Se le righe non cadono precise sui colpi.</div><div class="ctl"><div class="btn" id="nudgeBack">−5 ms</div><div class="btn" id="nudgeFwd">+5 ms</div></div></div>\n      <div class="set"><div class="t">Tolleranza</div><div class="d">Errore accettato prima di segnare un taglio in rosso.</div><div class="ctl"><div class="btn" id="tol">0 fotogrammi</div></div></div>\n      <div class="set"><div class="t">Animazioni</div><div class="d">Spegnile se il computer è lento.</div><div class="ctl"><div class="btn" id="motion">Sì</div></div></div>\n    </div>\n    <div class="col">\n      <div class="set"><div class="t">Marker in Premiere</div><div class="d">Segna i beat sulla timeline, per agganciarci i tagli con lo snap.</div><div class="ctl"><div class="btn" id="mark">Metti marker</div><div class="btn" id="unmark">Togli</div></div></div>\n      <div class="set"><div class="t">Segui la playhead</div><div class="d">Durante il play la vista scorre da sola.</div><div class="ctl"><div class="btn" id="follow">Sì</div></div></div>\n      <div class="set"><div class="t" id="version">Versione</div><div class="d" id="updState">Si aggiorna da solo.</div><div class="ctl"><div class="btn" id="updCheck">Controlla aggiornamenti</div><div class="btn" id="report">Copia rapporto tecnico</div></div></div>\n    </div>\n  </div>\n</div>\n<div class="pane" id="news">\n  <div class="paneHead"><div class="h">Novità</div><div class="grow"></div><div class="pill close">Chiudi</div></div>\n  <div id="newsList"></div>\n</div>\n\n<div id="tour">\n  <div id="spot"></div>\n  <div id="card"><div id="cardT"></div><div id="cardD"></div><div id="cardRow"><div id="cardN"></div><div class="grow"></div><div class="btn on" id="tourSkip">Salta</div><div class="btn white" id="tourNext">Avanti</div></div></div>\n</div>\n';

  // src/view/app.css
  var app_default2 = '/* Only what UXP is known to handle: flexbox, absolute boxes, system fonts. No grid, gap, transforms or transitions. */\nhtml, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background-color: #1e1e20; }\n#root { position: relative; display: flex; flex-direction: column; width: 100%; height: 100%; overflow: hidden; background-color: #1e1e20; color: #ececef; font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; font-size: 13px; }\n#root canvas { display: block; }\n.grow { flex: 1 1 0; }\n.btn, .pill, .link, .pick { cursor: pointer; white-space: nowrap; flex-shrink: 0; text-align: center; }\n.btn { height: 26px; line-height: 26px; padding: 0 11px; margin-right: 5px; border-radius: 13px; background-color: #333338; }\n.btn:hover { background-color: #45454c; }\n.btn:active { background-color: #5a5a63; }\n.btn.sq { width: 26px; padding: 0; margin: 0 0 0 5px; font-size: 16px; }\n.btn.on { background-color: rgba(255,255,255,0.18); color: #ffffff; }\n.btn.on:hover { background-color: rgba(255,255,255,0.3); }\n.btn.white { background-color: #ffffff; color: #3342d8; font-weight: 700; }\n.btn.off { opacity: 0.4; cursor: default; }\n.pill { height: 32px; line-height: 32px; padding: 0 16px; border-radius: 16px; background-color: #4a5af0; color: #ffffff; font-weight: 700; }\n.pill:hover { background-color: #6473ff; }\n.pill.quiet { background-color: #333338; color: #ececef; font-weight: 400; }\n.pill.off { opacity: 0.4; cursor: default; }\n.link { padding: 0 9px; height: 32px; line-height: 32px; color: #c4c4cb; }\n.link:hover { color: #ffffff; }\n.link.dot { color: #8f9bff; font-weight: 700; }\n.btn:focus, .pill:focus, .link:focus, .pick:focus { outline: 2px solid #8f9bff; }\n\n#strip { display: none; flex-direction: row; align-items: center; flex-shrink: 0; height: 0; overflow: hidden; padding: 0 8px 0 16px; background-color: #4a5af0; color: #ffffff; }\n#stripText { flex: 1 1 0; font-weight: 700; }\n#strip .btn { background-color: rgba(255,255,255,0.18); color: #ffffff; }\n#strip .btn.white { background-color: #ffffff; color: #3342d8; }\n\n#head1 { display: flex; flex-direction: row; align-items: center; flex-shrink: 0; padding: 10px 10px 8px 14px; }\n#brand { margin: 0 14px 0 7px; font-size: 17px; font-weight: 700; letter-spacing: -0.4px; white-space: nowrap; flex-shrink: 0; }\n#song { display: flex; flex-direction: row; align-items: center; flex: 0 1 380px; min-width: 60px; height: 32px; padding: 0 14px; margin-right: 8px; border-radius: 16px; background-color: #333338; overflow: hidden; }\n#songName { flex: 1 1 0; min-width: 0; line-height: 32px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n#songSwap { display: none; margin-left: 10px; color: #8f9bff; flex-shrink: 0; }\n\n#main { display: flex; flex-direction: row; flex: 1 1 0; min-height: 0; padding: 0 14px; }\n#left { width: 150px; flex-shrink: 0; margin-right: 16px; display: flex; flex-direction: column; align-items: center; justify-content: center; overflow: hidden; }\n#bpmRow { display: flex; flex-direction: row; align-items: center; justify-content: center; margin-top: 2px; }\n#bpm { width: 96px; height: 38px; box-sizing: border-box; padding: 0 4px; border: 0; border-radius: 8px; background-color: #333338; color: #ececef; font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; font-size: 25px; font-weight: 700; text-align: center; }\n#bpmCap { margin-left: 7px; color: #a0a0a8; }\n#bpmBtns { display: flex; flex-direction: row; margin-top: 7px; }\n#right { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; }\n#tools { display: flex; flex-direction: row; align-items: center; flex-shrink: 0; height: 32px; margin-bottom: 4px; overflow: hidden; }\n#pos { width: 74px; font-size: 17px; font-weight: 700; flex-shrink: 0; }\n#lamps { display: flex; flex-direction: row; flex-shrink: 0; margin-right: 10px; }\n.lamp { width: 9px; height: 18px; margin-right: 2px; border-radius: 2px; }\n.lamp.gap { margin-right: 5px; }\n#verdict { height: 22px; line-height: 22px; padding: 0 9px; border-radius: 11px; white-space: nowrap; flex-shrink: 0; }\n#verdict.yes { background-color: #3ddc84; color: #10301d; font-weight: 700; }\n#verdict.no { color: #ff7a6b; font-weight: 700; }\n.cap { color: #a0a0a8; margin-right: 7px; white-space: nowrap; flex-shrink: 0; }\n.seg { display: flex; flex-direction: row; flex-shrink: 0; padding: 2px; border-radius: 14px; background-color: #333338; }\n.pick { height: 24px; line-height: 24px; padding: 0 11px; border-radius: 12px; }\n.pick.on { background-color: #ececef; color: #1e1e20; }\n#time { flex: 1 1 0; min-height: 60px; position: relative; overflow: hidden; border-radius: 8px; background-color: #141415; cursor: crosshair; }\n#time canvas, #over canvas { position: absolute; left: 0; top: 0; }\n#over { height: 14px; margin-top: 5px; flex-shrink: 0; position: relative; overflow: hidden; border-radius: 4px; background-color: #141415; cursor: pointer; }\n#labels { position: absolute; left: 0; top: 0; width: 100%; height: 100%; overflow: hidden; pointer-events: none; }\n#labels div { position: absolute; white-space: nowrap; overflow: hidden; font-size: 11px; line-height: 15px; height: 15px; pointer-events: none; }\n#labels .bar { color: #c4c4cb; font-weight: 700; }\n#labels .clip { color: #e9eeee; }\n#labels .track { color: #ececef; background-color: #1e1e20; padding: 0 5px; border-radius: 7px; font-weight: 700; }\n#labels .flag { color: #ffffff; background-color: #d63a29; padding: 0 5px; border-radius: 7px; font-weight: 700; }\n#labels .flag.sel { background-color: #4a5af0; }\n#head { position: absolute; top: 0; width: 2px; height: 100%; background-color: #8f9bff; pointer-events: none; }\n#empty { position: absolute; left: 0; top: 0; width: 100%; height: 100%; display: none; align-items: center; justify-content: center; text-align: center; font-size: 15px; color: #c4c4cb; pointer-events: none; }\n\n#bar { position: relative; overflow: hidden; display: flex; flex-direction: row; align-items: center; flex-shrink: 0; height: 44px; margin: 8px 10px 10px 10px; padding: 0 9px 0 10px; border-radius: 12px; color: #ffffff; }\n#prog { position: absolute; left: 0; bottom: 0; height: 4px; width: 0; background-color: #8f9bff; }\n#bar.bad .btn.white { color: #b8261a; }\n#status { flex: 1 1 0; min-width: 0; max-height: 36px; overflow: hidden; margin: 0 10px 0 6px; line-height: 17px; font-weight: 700; }\n#bar .btn { margin: 0 0 0 5px; }\n\n.pane { position: absolute; left: 0; top: 0; width: 100%; height: 100%; display: none; flex-direction: column; box-sizing: border-box; padding: 12px 14px; background-color: #1e1e20; overflow-x: hidden; overflow-y: auto; }\n.paneHead { display: flex; flex-direction: row; align-items: center; flex-shrink: 0; margin-bottom: 12px; }\n.h { font-size: 21px; font-weight: 700; letter-spacing: -0.4px; }\n.cols { display: flex; flex-direction: row; flex-shrink: 0; }\n.col { flex: 1 1 0; min-width: 0; margin-right: 24px; }\n.set { padding: 9px 0 10px 0; border-top: 1px solid #38383d; }\n.t { font-weight: 700; }\n.d { color: #a0a0a8; margin: 1px 0 7px 0; }\n.ctl { display: flex; flex-direction: row; flex-wrap: wrap; }\n.ctl .btn { margin-bottom: 4px; }\n.rel { padding: 10px 0; border-top: 1px solid #38383d; }\n.rel .d { margin: 3px 0 0 0; }\n\n#tour { position: absolute; left: 0; top: 0; width: 100%; height: 100%; display: none; background-color: rgba(0,0,0,0.55); }\n#spot { position: absolute; box-sizing: border-box; border: 3px solid #8f9bff; border-radius: 14px; }\n#card { position: absolute; width: 330px; box-sizing: border-box; padding: 14px 12px 12px 16px; border-radius: 14px; background-color: #4a5af0; color: #ffffff; }\n#cardT { font-size: 17px; font-weight: 700; margin-bottom: 4px; }\n#cardD { font-size: 13px; line-height: 18px; margin-bottom: 11px; }\n#cardRow { display: flex; flex-direction: row; align-items: center; }\n#cardRow .btn { margin: 0 0 0 5px; }\n\n.small #left { display: none; }\n.small #brand, .small .cap, .small #lamps { display: none; }\n.small #bpmRow { margin: 0 8px 0 0; flex-shrink: 0; }\n.small #bpm { width: 62px; height: 32px; font-size: 17px; }\n.small #bpmCap, .small #openNews { display: none; }\n.small #song { flex: 1 1 0; }\n.small .cols { flex-direction: column; }\n.small .link { padding: 0 5px; }\n.short #left { width: 116px; }\n';

  // CHANGELOG.json
  var CHANGELOG_default = [
    {
      version: "0.3.0",
      notes: [
        "Si chiama In Time.",
        "Colori scuri e neutri, come Premiere.",
        "Animazioni: playhead fluida, step e metronomo a tempo, tagli che scattano sul beat. Si spengono dalle Impostazioni.",
        "Guida al primo avvio e aggiornamenti dal pannello."
      ]
    },
    {
      version: "0.1.0",
      notes: [
        "Prima versione: BPM, griglia, tagli a tempo e fuori tempo, correzione, marker."
      ]
    }
  ];

  // src/ui.js
  var $ = (id) => document.getElementById(id);
  var VERSION = CHANGELOG_default[0].version;
  var RULER = 18;
  var SONG_H = 44;
  var store = { get: (k) => {
    try {
      return localStorage.getItem("intime." + k);
    } catch (e) {
      return null;
    }
  }, set: (k, v) => {
    try {
      localStorage.setItem("intime." + k, v);
    } catch (e) {
    }
  } };
  var base = (p) => p.split(/[\\/]/).pop();
  var cls = (el, name, on) => {
    if (el.classList.contains(name) !== !!on) el.classList.toggle(name);
  };
  function startUi(host, env) {
    const { scale = 1, root } = env;
    let dead = false;
    const style = document.createElement("style");
    style.textContent = app_default2;
    document.head.appendChild(style);
    root.innerHTML = app_default;
    const S = {
      seq: null,
      songs: [],
      song: null,
      info: null,
      // info: { bpm, first, known, drift, wave, duration }
      div: "beat",
      tol: 0,
      follow: true,
      t0: 0,
      pps: 40,
      fitted: false,
      now: 0,
      shown: 0,
      moving: false,
      motion: store.get("motion") !== "0",
      progress: null,
      cuts: [],
      sel: null,
      busy: false,
      dirty: true,
      sig: "",
      taps: [],
      errors: [],
      timing: 0
    };
    let W = 0, H = 0, OW = 0, RW = 0, RH = 0, status = { text: "", bad: false };
    const cv = $("cv"), over = $("overCv"), g2 = cv.getContext("2d"), o2 = over.getContext("2d");
    function say(text, bad = false) {
      status = { text, bad };
      paintStatus();
    }
    function paintStatus() {
      const text = status.text || summary(), el = $("status");
      if (el.textContent !== text) el.textContent = text;
      cls($("bar"), "bad", status.bad);
      cls($("bar"), "todo", !status.bad && offCuts().length > 0);
    }
    function fail(e) {
      S.errors.push(`${(/* @__PURE__ */ new Date()).toISOString()} ${e.stack || e}`);
      S.errors = S.errors.slice(-10);
      say(e.message || String(e), true);
    }
    const act = (fn) => async () => {
      if (S.busy) return;
      S.busy = true;
      try {
        await fn();
      } catch (e) {
        fail(e);
      } finally {
        S.busy = false;
        S.progress = null;
        refresh();
      }
    };
    const pack = (v) => Array.from(v, (x) => String.fromCharCode(48 + Math.round(Math.min(1, x) * 70))).join("");
    const unpack = (s) => Float32Array.from(s, (c) => (c.charCodeAt(0) - 48) / 70);
    function remember() {
      const i = S.info;
      if (!S.song || !i) return;
      const w = i.wave && { rate: i.wave.rate, all: pack(i.wave.all), bass: pack(i.wave.bass) };
      try {
        localStorage.setItem("intime:" + S.song.path, JSON.stringify({ ...i, wave: w }));
      } catch (e) {
      }
    }
    function recall(path) {
      try {
        const i = JSON.parse(localStorage.getItem("intime:" + path));
        if (i && i.wave) i.wave = { rate: i.wave.rate, all: unpack(i.wave.all), bass: unpack(i.wave.bass) };
        return i;
      } catch (e) {
        return null;
      }
    }
    function findSongs(seq) {
      const by = /* @__PURE__ */ new Map();
      for (const t of seq.audio) for (const it of t.items) {
        if (!host.canRead(it.path) || it.speed !== 1) continue;
        const k = it.path + "|" + t.index, s = by.get(k) || { path: it.path, total: 0, parts: [] };
        s.total += it.end - it.start;
        s.parts.push({ start: it.start / TICKS, end: it.end / TICKS, in: it.in / TICKS });
        by.set(k, s);
      }
      const best = /* @__PURE__ */ new Map();
      for (const s of by.values()) if (!best.has(s.path) || best.get(s.path).total < s.total) best.set(s.path, s);
      const list = [...best.values()].sort((a, b) => b.total - a.total);
      list.forEach((s) => s.parts.sort((a, b) => a.start - b.start));
      return list;
    }
    const grid = () => S.song && S.info && S.info.bpm ? { bpm: S.info.bpm, first: S.info.first, parts: S.song.parts } : null;
    function setSeq(seq) {
      const changed = !seq || !S.seq || seq.id !== S.seq.id;
      S.seq = seq;
      S.songs = seq ? findSongs(seq) : [];
      const path = S.song && !changed ? S.song.path : null;
      pickSong(S.songs.find((s) => s.path === path) || S.songs[0] || null);
      if (changed) {
        S.fitted = false;
        S.sel = null;
      }
    }
    function pickSong(song) {
      if (!song || !S.song || song.path !== S.song.path) S.info = song ? recall(song.path) : null;
      S.song = song;
      rejudge();
    }
    function rejudge() {
      const g = grid();
      S.cuts = g && S.seq ? judge(g, findCuts(S.seq.video, S.seq.tpf), S.seq.tpf, S.div, S.tol) : [];
      if (S.sel && !S.cuts.some((c) => c.id === S.sel)) S.sel = null;
      refresh();
    }
    const offCuts = () => S.cuts.filter((c) => c.off);
    const selected = () => S.cuts.find((c) => c.id === S.sel);
    function summary() {
      if (!S.seq) return "Apri una sequenza in Premiere.";
      if (!S.song) return "Metti la canzone (WAV, AIFF o MP3) su una traccia audio.";
      if (!grid()) return "Premi Trova i BPM, oppure scrivili a mano.";
      const c = selected(), g = grid();
      if (c) {
        const p = position(beatAt(g, c.ticks / TICKS));
        const n2 = Math.abs(c.delta), when = c.delta === 0 ? "a tempo" : `${n2} fotogramm${n2 === 1 ? "o" : "i"} in ${c.delta > 0 ? "ritardo" : "anticipo"}`;
        return `Taglio su V${c.track + 1}, battuta ${p.bar}, beat ${p.beat}: ${when}.`;
      }
      const n = offCuts().length;
      if (!S.cuts.length) return "Nessun taglio video nella sequenza.";
      return n ? `${n} ${n === 1 ? "taglio" : "tagli"} fuori tempo su ${S.cuts.length}.` : `Tutti i ${S.cuts.length} tagli sono a tempo.`;
    }
    function setInfo(change) {
      S.info = { first: S.song ? S.song.parts[0].in : 0, known: false, drift: 0, ...S.info, ...change };
      status = { text: "", bad: false };
      remember();
      rejudge();
    }
    const V = { t0: 0, pps: 40 };
    const X = (t) => (t - V.t0) * V.pps, Tm = (x) => V.t0 + x / V.pps;
    const seqEnd = () => S.seq ? Math.max(1, S.seq.end / TICKS) : 1;
    function clampView() {
      S.pps = Math.max(W / (seqEnd() * 1.05), Math.min(1500, S.pps));
      S.t0 = Math.max(0, Math.min(seqEnd() * 1.05 - W / S.pps, S.t0));
    }
    const rect = (c, x, y, w, h, color) => {
      c.fillStyle = color;
      c.fillRect(x * scale, y * scale, w * scale, h * scale);
    };
    const pool = [];
    let used = 0;
    function label(kind, x, y, text, width) {
      let el = pool[used];
      if (!el) {
        el = document.createElement("div");
        $("labels").appendChild(el);
        pool.push(el);
      }
      used++;
      if (el.className !== kind) el.className = kind;
      if (el.textContent !== text) el.textContent = text;
      el.style.left = Math.round(x) + "px";
      el.style.top = Math.round(y) + "px";
      el.style.width = width ? Math.max(0, Math.floor(width)) + "px" : "auto";
      el.style.display = "block";
    }
    function rows() {
      const used2 = S.seq ? S.seq.video.filter((t) => t.items.length).map((t) => t.index) : [];
      const n = used2.length, top = RULER + 4, free = H - top - SONG_H - 6;
      const h = n ? Math.max(14, Math.min(58, free / n)) : 0;
      return { h, used: used2, video: (i) => top + (n - 1 - used2.indexOf(i)) * h, song: top + n * h + 2 };
    }
    const clock = () => Date.now(), out = (p) => 1 - (1 - p) ** 3, clamp01 = (p) => Math.max(0, Math.min(1, p));
    const tweens = /* @__PURE__ */ new Map();
    function tween(key, ms, fn, done) {
      if (!S.motion) {
        tweens.delete(key);
        fn(1);
        if (done) done();
        return;
      }
      tweens.set(key, { from: clock(), ms, fn, done });
      fn(0);
    }
    function runTweens() {
      for (const [k, t] of [...tweens]) {
        const p = clamp01((clock() - t.from) / t.ms);
        t.fn(out(p));
        if (p === 1 && tweens.get(k) === t) {
          tweens.delete(k);
          if (t.done) t.done();
        }
      }
    }
    let reveal = 1, moves = /* @__PURE__ */ new Map();
    function sweep() {
      tween("reveal", 900, (p) => {
        reveal = p;
        S.dirty = true;
      });
    }
    function slide(trims) {
      if (!S.motion || !trims.length) return;
      const t0 = clock(), first = Math.min(...trims.map((t) => t.to)), span = Math.max(1, Math.max(...trims.map((t) => t.to)) - first);
      moves = new Map(trims.map((t) => [`${t.cut.track}:${t.to}`, { from: t.from, delta: t.cut.delta, at: t0 + 700 * (t.to - first) / span }]));
      tween("moves", 1500, () => {
        S.dirty = true;
      }, () => {
        moves = /* @__PURE__ */ new Map();
        S.dirty = true;
      });
    }
    const moveOf = (track, ticks) => {
      const m = moves.get(`${track}:${ticks}`);
      return m && { ...m, p: out(clamp01((clock() - m.at) / 320)), pop: clamp01((clock() - m.at - 180) / 520) };
    };
    const edge = (track, ticks) => {
      const m = moveOf(track, ticks);
      return m ? m.from + (ticks - m.from) * m.p : ticks;
    };
    function draw() {
      g2.clearRect(0, 0, cv.width, cv.height);
      used = 0;
      const g = grid(), t1 = Tm(W), R = rows();
      rect(g2, 0, 0, W, RULER, "#1b1b1d");
      if (g) {
        const beatPx = 60 / g.bpm * V.pps, every = beatPx * 4 > 34 ? 1 : beatPx * 16 > 34 ? 4 : beatPx * 64 > 34 ? 16 : 64;
        const bars = lines(g, V.t0 - 240 / g.bpm, t1, "bar");
        bars.forEach((b, i) => {
          const bar = Math.round(b.beat / 4), x = X(b.t), next = bars[i + 1] ? X(bars[i + 1].t) : x + beatPx * 4;
          const block = every === 1 ? bar : Math.floor(bar / 4);
          if (block & 1) rect(g2, x, RULER, next - x, H, "#1a1a1c");
        });
        const finest = beatPx / 4 >= 7 ? "step" : beatPx >= 6 ? "beat" : "bar";
        for (const l of lines(g, V.t0, t1, finest)) {
          if (X(l.t) > W * reveal) break;
          const isBar = Math.abs(l.beat / 4 - Math.round(l.beat / 4)) < 1e-6, isBeat = Math.abs(l.beat - Math.round(l.beat)) < 1e-6;
          if (finest === "bar" && Math.round(l.beat / 4) % every) continue;
          rect(g2, X(l.t), isBar ? 0 : RULER, 1, H, isBar ? "#5a5a61" : isBeat ? "#34343a" : "#252529");
        }
        for (const b of bars) {
          const bar = Math.round(b.beat / 4);
          if ((bar % every + every) % every === 0 && X(b.t) > -30) label("bar", X(b.t) + 4, 1, String(bar + 1));
        }
      }
      if (S.seq) for (const tr of S.seq.video) {
        const y = R.video(tr.index);
        for (const it of tr.items) {
          const a = Math.max(-2, X(edge(tr.index, it.start) / TICKS)), b = Math.min(W + 2, X(edge(tr.index, it.end) / TICKS));
          if (b < 0 || a > W) continue;
          const w = Math.max(1, b - a - 1), film = R.h >= 30;
          rect(g2, a, y + 1, w, R.h - 2, "#3a3b42");
          if (film) {
            const o = X(it.start / TICKS), first = Math.max(0, Math.floor((a - o) / 9));
            for (let q = first, px; (px = o + 4 + q * 9) < b - 5; q++) if (px > a) {
              rect(g2, px, y + 3, 4, 3, "#141415");
              rect(g2, px, y + R.h - 6, 4, 3, "#141415");
            }
          }
          if (b - a > 46 && R.h >= 14) label("clip", a + 6, y + (film ? 8 : 1), it.name || "clip", b - a - 12);
        }
      }
      if (S.song) {
        const y = R.song, w = S.info && S.info.wave;
        for (const p of S.song.parts) {
          const a = Math.max(0, X(p.start)), b = Math.min(W, X(p.end));
          if (b <= a) continue;
          rect(g2, a, y, b - a, SONG_H, "#0f0f10");
          if (!w) continue;
          for (let x = Math.floor(a); x < Math.min(b, W * reveal); x++) {
            const s0 = Tm(x) - p.start + p.in, i = Math.max(0, Math.floor(s0 * w.rate)), j = Math.max(i + 1, Math.floor((s0 + 1 / V.pps) * w.rate));
            let all = 0, bass = 0;
            for (let k = i; k < j && k < w.all.length; k++) {
              if (w.all[k] > all) all = w.all[k];
              if (w.bass[k] > bass) bass = w.bass[k];
            }
            const h1 = all * (SONG_H - 4), h2 = bass * (SONG_H - 4);
            if (h1 > 0.5) rect(g2, x, y + (SONG_H - h1) / 2, 1, h1, "#5c5c66");
            if (h2 > 0.5) rect(g2, x, y + (SONG_H - h2) / 2, 1, h2, "#e9e9ec");
          }
        }
        if (g && 60 / g.bpm * V.pps > 8) {
          for (const l of lines(g, V.t0, t1, "beat")) if (X(l.t) <= W * reveal) rect(g2, X(l.t), y, 1, SONG_H, "#5b6bff");
        }
      }
      let lastFlag = {};
      for (const c of S.cuts) {
        const mv = moveOf(c.track, c.ticks), x = X(edge(c.track, c.ticks) / TICKS), y = R.video(c.track), sel = c.id === S.sel;
        if (x < -40 || x > W + 5 || x > W * reveal) continue;
        if (mv && mv.p < 0.5) {
          rect(g2, x - 1, y, 2, R.h, "#ff4d3a");
          if (mv.p < 0.2) label("flag", x + 2, y + Math.max(0, R.h - (R.h >= 44 ? 24 : 16)), (mv.delta > 0 ? "+" : "−") + Math.abs(mv.delta));
          continue;
        }
        if (mv && mv.pop < 1) {
          const w = 26 * (1 - mv.pop);
          g2.globalAlpha = 0.55 * (1 - mv.pop);
          rect(g2, x - w / 2, y, w, R.h, "#3ddc84");
          g2.globalAlpha = 1;
        }
        if (c.off) {
          rect(g2, x - 1, y, 2, R.h, sel ? "#8f9bff" : "#ff4d3a");
          const gx = X(c.target * S.seq.tpf / TICKS);
          if (Math.abs(gx - x) > 3) rect(g2, Math.min(gx, x), y + R.h - 4, Math.abs(gx - x), 2, sel ? "#8f9bff" : "#ff4d3a");
          if (sel || x - (lastFlag[c.track] ?? -99) > 26) {
            label(sel ? "flag sel" : "flag", x + 2, y + Math.max(0, R.h - (R.h >= 44 ? 24 : 16)), (c.delta > 0 ? "+" : "−") + Math.abs(c.delta));
            lastFlag[c.track] = x;
          }
        } else rect(g2, x - 1, y, 2, R.h, sel ? "#8f9bff" : "#3ddc84");
      }
      if (S.seq && R.h >= 14) for (const i of R.used) label("track", 3, R.video(i) + R.h - (R.h >= 44 ? 24 : 16), "V" + (i + 1));
      if (reveal < 1) {
        rect(g2, W * reveal - 2, 0, 2, H, "#8f9bff");
        g2.globalAlpha = 0.15;
        rect(g2, W * reveal - 60, 0, 60, H, "#8f9bff");
        g2.globalAlpha = 1;
      }
      for (let i = used; i < pool.length; i++) if (pool[i].style.display !== "none") pool[i].style.display = "none";
      drawOver();
    }
    function drawOver() {
      o2.clearRect(0, 0, over.width, over.height);
      if (!S.seq) return;
      const k = OW / (seqEnd() * 1.05);
      if (S.song) for (const p of S.song.parts) rect(o2, p.start * k, 9, (p.end - p.start) * k, 3, "#5c5c66");
      rect(o2, V.t0 * k, 0, Math.max(3, W / V.pps * k), 16, "#3a3a40");
      for (const c of S.cuts) if (c.off) rect(o2, c.ticks / TICKS * k, 2, 2, 10, "#ff4d3a");
    }
    const lamps = [];
    for (let i = 0; i < 16; i++) {
      const d = document.createElement("div");
      d.className = "lamp" + (i >> 2 & 1 ? " alt" : "") + (i % 4 === 3 ? " gap" : "");
      $("lamps").appendChild(d);
      lamps.push({ el: d, v: 0, last: -1, base: i >> 2 & 1 ? [64, 64, 71] : [84, 84, 92] });
    }
    const mix = (a, b, p) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * p)).join(",")})`;
    let barNow = [43, 43, 46], barKey = "", pulse2 = 0, beatWas = null;
    const met = $("met"), mc = met.getContext("2d"), logo = $("logo");
    let metKey = "";
    const size = (c, w, h) => {
      c.width = w * scale;
      c.height = h * scale;
      c.style.width = w + "px";
      c.style.height = h + "px";
    };
    function metronome(c, w, h, sway, bpm, on) {
      const k = scale, cx = w / 2, line = (x0, y0, x1, y1, t, col2) => {
        c.strokeStyle = col2;
        c.lineWidth = t * k;
        c.lineCap = "round";
        c.beginPath();
        c.moveTo(x0 * k, y0 * k);
        c.lineTo(x1 * k, y1 * k);
        c.stroke();
      };
      const shape = (pts, col2) => {
        c.fillStyle = col2;
        c.beginPath();
        pts.forEach(([x, y], i) => i ? c.lineTo(x * k, y * k) : c.moveTo(x * k, y * k));
        c.closePath();
        c.fill();
      };
      c.clearRect(0, 0, w * k, h * k);
      shape([[cx - w * 0.13, h * 0.03], [cx + w * 0.13, h * 0.03], [cx + w * 0.36, h * 0.97], [cx - w * 0.36, h * 0.97]], "#d9d9dd");
      shape([[cx - w * 0.085, h * 0.1], [cx + w * 0.085, h * 0.1], [cx + w * 0.215, h * 0.7], [cx - w * 0.215, h * 0.7]], "#1a1a1c");
      if (h > 60) for (let i = 0; i < 9; i++) line(cx - 3 - (i % 2 ? 0 : 3), h * (0.17 + i * 0.055), cx + 3 + (i % 2 ? 0 : 3), h * (0.17 + i * 0.055), 1, "#66666e");
      const a = sway * 0.42, px = cx, py = h * 0.7, len = h * 0.62, tip = [px + Math.sin(a) * len, py - Math.cos(a) * len], col = on ? "#3ddc84" : "#5b6bff";
      line(px, py, tip[0], tip[1], Math.max(1.5, h / 50), col);
      const f2 = 0.88 - 0.6 * Math.max(0, Math.min(1, (bpm - 50) / 150)), wx = px + Math.sin(a) * len * f2, wy = py - Math.cos(a) * len * f2, r = h * 0.05;
      const ux = Math.cos(a) * r * 1.3, uy = Math.sin(a) * r * 1.3, vx = Math.sin(a) * r, vy = -Math.cos(a) * r;
      shape([[wx - ux + vx, wy - uy + vy], [wx + ux + vx, wy + uy + vy], [wx + ux * 0.7 - vx, wy + uy * 0.7 - vy], [wx - ux * 0.7 - vx, wy - uy * 0.7 - vy]], col);
      shape([[cx - w * 0.215, h * 0.7], [cx + w * 0.215, h * 0.7], [cx + w * 0.23, h * 0.77], [cx - w * 0.23, h * 0.77]], "#d9d9dd");
    }
    size(logo, 24, 26);
    metronome(logo.getContext("2d"), 24, 26, 0.75, 120, false);
    let MW = 0, MH = 0;
    function drawMet(beat, on, listening) {
      const bpm = listening || (grid() ? S.info.bpm : 100), sway = listening || grid() ? Math.sin(Math.PI * beat) : 0, key = `${sway.toFixed(3)}|${bpm}|${on}|${MW}x${MH}`;
      if (key === metKey || !MW) return;
      metKey = key;
      metronome(mc, MW, MH, sway, bpm, on);
    }
    function paintHead() {
      const g = grid(), t = S.shown / TICKS, x = X(t), playing = S.moving && S.motion;
      let lit = -1, pos = "–", text = "", yes = false, no = false;
      if (g) {
        const beat = beatAt(g, t), p = position(beat);
        lit = p.index;
        pos = `${Math.max(0, p.bar)}:${p.beat}:${p.step}`;
        const whole = Math.floor(beat + 0.02);
        if (playing && beatWas !== null && whole === beatWas + 1) pulse2 = p.beat === 1 ? 1 : 0.6;
        beatWas = whole;
        if (!S.moving) {
          const d = checkFrame(g, Math.round(S.now / S.seq.tpf), S.seq.tpf, S.div).delta;
          yes = d === 0;
          no = !yes;
          text = yes ? "A tempo" : `${d > 0 ? "+" : "−"}${Math.abs(d)} fotogramm${Math.abs(d) === 1 ? "o" : "i"}`;
        }
      }
      const w = 2 + Math.round(pulse2 * 4);
      $("head").style.width = w + "px";
      $("head").style.left = Math.round(x - w / 2 + 1) + "px";
      $("head").style.display = S.seq && x >= 0 && x <= W ? "block" : "none";
      $("bpm").style.color = mix([240, 240, 243], [143, 155, 255], pulse2);
      pulse2 = pulse2 < 0.05 ? 0 : pulse2 * S.decay;
      if ($("pos").textContent !== pos) $("pos").textContent = pos;
      if ($("verdict").textContent !== text) $("verdict").textContent = text;
      cls($("verdict"), "yes", yes);
      cls($("verdict"), "no", no);
      lamps.forEach((l, i) => {
        l.v = i === lit ? 1 : S.motion ? l.v * S.decay : 0;
        const q = Math.round(l.v * 12);
        if (q !== l.last) {
          l.last = q;
          l.el.style.backgroundColor = mix(l.base, i === 0 ? [255, 255, 255] : [111, 125, 255], q / 12);
        }
      });
      if (S.progress !== null) drawMet(clock() / 430, false, 100);
      else drawMet(g ? beatAt(g, t) : 0, yes);
      const want2 = $("bar").classList.contains("bad") ? [178, 42, 28] : $("bar").classList.contains("todo") ? [74, 90, 240] : [43, 43, 46];
      barNow = barNow.map((v, i) => S.motion ? v + (want2[i] - v) * (1 - S.decay) : want2[i]);
      const key = barNow.map(Math.round).join();
      if (key !== barKey) {
        barKey = key;
        $("bar").style.backgroundColor = `rgb(${key})`;
      }
      $("prog").style.width = S.progress === null ? "0" : Math.round(S.progress * 100) + "%";
    }
    function refresh() {
      S.dirty = true;
      const g = grid(), n = offCuts().length, c = selected(), b = $("bpm");
      if (document.activeElement !== b) b.value = g ? String(+g.bpm.toFixed(3)).replace(".", ",") : "";
      const name = S.song ? base(S.song.path) : "Nessuna canzone in timeline";
      if ($("songName").textContent !== name) $("songName").textContent = name;
      $("songSwap").style.display = S.songs.length > 1 ? "block" : "none";
      cls($("analyze"), "quiet", !!g);
      cls($("analyze"), "off", !S.song || S.busy);
      const find = g ? "Trova di nuovo" : "Trova i BPM";
      if ($("analyze").textContent !== find) $("analyze").textContent = find;
      for (const id of ["halve", "double", "oneBack", "oneHere", "oneFwd", "nudgeBack", "nudgeFwd", "mark"]) cls($(id), "off", !g);
      for (const id of ["prevCut", "nextCut", "fixAll"]) $(id).style.display = n ? "block" : "none";
      $("fixOne").style.display = c && c.off && n > 1 ? "block" : "none";
      const all = n > 1 ? `Correggi tutti (${n})` : "Correggi";
      if ($("fixAll").textContent !== all) $("fixAll").textContent = all;
      document.querySelectorAll(".pick").forEach((e) => cls(e, "on", e.getAttribute("data-div") === S.div));
      $("tol").textContent = S.tol === 1 ? "1 fotogramma" : `${S.tol} fotogrammi`;
      $("follow").textContent = S.follow ? "Sì" : "No";
      $("motion").textContent = S.motion ? "Sì" : "No";
      const empty = !S.seq ? "Apri una sequenza in Premiere." : !S.song ? "Metti la canzone su una traccia audio della sequenza." : "";
      $("empty").textContent = empty;
      $("empty").style.display = empty ? "flex" : "none";
      paintStatus();
    }
    const click = (id, fn) => {
      const el = $(id), run = () => {
        if (!el.classList.contains("off")) fn();
      };
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", "0");
      el.addEventListener("click", run);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          run();
        }
      });
    };
    function zoom(f2, x = W / 2) {
      const t = Tm(x);
      S.pps *= f2;
      clampView();
      S.t0 = t - x / S.pps;
      clampView();
      S.dirty = true;
    }
    function show(t) {
      const x = (t - S.t0) * S.pps;
      if (x < 40 || x > W - 40) {
        S.t0 = t - W / S.pps / 2;
        clampView();
      }
      S.dirty = true;
    }
    async function runAnalysis() {
      const song = S.song;
      S.progress = 0;
      say("Leggo la canzone…");
      const buf = await host.readFile(song.path);
      const audio = await decodeAudio(buf, (p) => {
        S.progress = p * 0.6;
        say(`Leggo la canzone… ${Math.round(p * 100)}%`);
      });
      const r = await analyze(audio, (p) => {
        S.progress = 0.6 + p * 0.4;
        say(`Cerco i BPM… ${Math.round(p * 100)}%`);
      });
      if (!S.song || S.song.path !== song.path) return;
      if (r.error) {
        S.info = { ...S.info, wave: r.wave, duration: r.duration };
        throw new Error(r.error);
      }
      setInfo({ bpm: r.bpm, first: r.first, drift: r.drift, wave: r.wave, duration: r.duration, known: true });
      S.fitted = false;
      sweep();
      const bpm = String(r.bpm).replace(".", ",");
      if (r.drift > 0.03) say(`${bpm} BPM, ma il tempo di questa canzone non è costante: la griglia può sbagliare di circa ${Math.round(r.drift * 1e3)} ms.`, true);
      else say(`${bpm} BPM. Controlla che le righe blu cadano sui colpi della canzone.`);
    }
    async function fix(cuts) {
      const { trims, refused } = planFixes(cuts, S.seq.tpf);
      const why = refused.length ? ` ${refused.length} non corrett${refused.length === 1 ? "o" : "i"}: ${[...new Set(refused.map((r2) => r2.why))].join("; ")}.` : "";
      if (!trims.length) return say(`Nessun taglio spostato.${why}`, true);
      const r = await host.trim(trims);
      if (!r.wrong.length) slide(trims);
      S.sel = null;
      setSeq(r.state);
      S.sig = "";
      if (r.wrong.length) {
        S.errors.push(`trim: ${r.wrong.length}/${trims.length} diversi dal previsto`);
        return say(`Premiere ha applicato ${r.wrong.length} tagli in modo diverso dal previsto. Annulla con Ctrl/Cmd+Z e controlla.`, true);
      }
      const undo = r.undoSteps > 1 ? ` Per annullare: Ctrl/Cmd+Z ${r.undoSteps} volte.` : " Si annulla con Ctrl/Cmd+Z.";
      say(`${trims.length} ${trims.length === 1 ? "taglio spostato" : "tagli spostati"} sul beat.${undo}${why}`, refused.length > 0);
    }
    async function putMarkers() {
      const g = grid(), list = [];
      for (const p of S.song.parts) for (const l of lines(g, Math.max(0, p.start), Math.min(p.end, seqEnd()), S.div)) {
        const q = position(l.beat);
        list.push({ ticks: Math.round(l.t * TICKS / S.seq.tpf) * S.seq.tpf, name: `${q.bar}.${q.beat}${q.step > 1 ? "." + q.step : ""}`, color: q.index === 0 ? 1 : q.step === 1 ? 6 : 0 });
      }
      if (list.length > 1200) return say(`Sarebbero ${list.length} marker: scegli Beat o Battuta.`, true);
      say(`Metto ${list.length} marker…`);
      await host.clearMarkers();
      const n = await host.addMarkers(list);
      if (n !== list.length) return say(`Premiere ha creato ${n} marker su ${list.length}.`, true);
      say(`${n} marker sulla timeline. Con lo snap attivo i tagli ci si agganciano.`);
    }
    click("analyze", act(runAnalysis));
    click("songSwap", () => {
      if (S.songs.length < 2) return;
      const i = S.songs.findIndex((s) => s.path === S.song.path);
      pickSong(S.songs[(i + 1) % S.songs.length]);
      say("");
    });
    click("halve", () => setInfo({ bpm: S.info.bpm / 2 }));
    click("double", () => setInfo({ bpm: S.info.bpm * 2 }));
    click("oneBack", () => setInfo({ first: S.info.first - 60 / S.info.bpm }));
    click("oneFwd", () => setInfo({ first: S.info.first + 60 / S.info.bpm }));
    click("oneHere", () => {
      const g = grid(), t = S.info.known ? nearest(g, S.now / TICKS, "beat") : S.now / TICKS;
      setInfo({ first: S.info.first + beatAt(g, t) * 60 / g.bpm });
    });
    click("nudgeBack", () => setInfo({ first: S.info.first - 5e-3 }));
    click("nudgeFwd", () => setInfo({ first: S.info.first + 5e-3 }));
    click("tap", () => {
      if (!S.song) return;
      const t = Date.now();
      if (S.taps.length && t - S.taps[S.taps.length - 1] > 2e3) S.taps = [];
      S.taps.push(t);
      S.taps = S.taps.slice(-16);
      if (S.taps.length < 4) return say(`Batti ancora: ${4 - S.taps.length}…`);
      const bpm = Math.round(6e4 * (S.taps.length - 1) / (t - S.taps[0]));
      if (bpm >= 30 && bpm <= 300) setInfo({ bpm });
    });
    const typed = () => {
      const v = parseFloat($("bpm").value.replace(",", "."));
      if (!S.song || !$("bpm").value) return refresh();
      if (!(v >= 30 && v <= 300)) {
        say("Scrivi un valore tra 30 e 300 BPM.", true);
        return;
      }
      if (!S.info || Math.abs(v - S.info.bpm) > 5e-4) setInfo({ bpm: v });
    };
    $("bpm").addEventListener("change", typed);
    $("bpm").addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        typed();
        $("bpm").blur();
      }
    });
    document.querySelectorAll(".pick").forEach((e) => {
      e.id = "pick-" + e.getAttribute("data-div");
      click(e.id, () => {
        S.div = e.getAttribute("data-div");
        say("");
        rejudge();
      });
    });
    click("tol", () => {
      S.tol = (S.tol + 1) % 3;
      say("");
      rejudge();
    });
    click("zoomIn", () => zoom(1.5));
    click("zoomOut", () => zoom(1 / 1.5));
    click("motion", () => {
      S.motion = !S.motion;
      store.set("motion", S.motion ? "1" : "0");
      refresh();
    });
    click("follow", () => {
      S.follow = !S.follow;
      refresh();
    });
    const step = (dir) => act(async () => {
      const off = offCuts(), from = selected() ? selected().ticks : S.now;
      const c = dir > 0 ? off.find((x) => x.ticks > from) || off[0] : [...off].reverse().find((x) => x.ticks < from) || off[off.length - 1];
      S.sel = c.id;
      say("");
      show(c.ticks / TICKS);
      await host.seek(c.ticks);
    });
    click("prevCut", step(-1));
    click("nextCut", step(1));
    click("fixOne", act(() => fix([selected()])));
    click("fixAll", act(() => fix(offCuts())));
    click("mark", act(putMarkers));
    click("unmark", act(async () => {
      const n = await host.clearMarkers();
      say(n ? `${n} marker tolti.` : "Non ci sono marker di In Time.");
    }));
    click("report", act(async () => {
      const q = S.seq, i = S.info || {};
      const text = [
        `In Time ${VERSION} (${host.name} ${host.version || ""})`,
        navigator.userAgent || "",
        `pannello ${W}x${H} dpr ${window.devicePixelRatio}`,
        q ? `sequenza ${(TICKS / q.tpf).toFixed(3)} fps, tracce V${q.video.length} A${q.audio.length}, clip ${q.video.map((t) => t.items.length)}, lettura ${S.timing} ms` : "nessuna sequenza",
        `canzone ${S.song ? S.song.path.split(".").pop() + ", pezzi " + JSON.stringify(S.song.parts) : "no"}`,
        `bpm ${i.bpm} first ${i.first} deriva ${i.drift}`,
        `tagli ${S.cuts.length}, fuori ${offCuts().map((c) => `${c.frame}:${c.delta}`).slice(0, 40).join(" ")}`,
        "errori:",
        ...S.errors
      ].join("\n");
      await (navigator.clipboard.writeText ? navigator.clipboard.writeText(text) : navigator.clipboard.setContent({ "text/plain": text }));
      say("Rapporto copiato negli appunti.");
    }));
    let openPane = null;
    const pane = (id) => {
      const from = openPane;
      if (id === from) return;
      openPane = id;
      if (id) {
        const el = $(id);
        for (const p of ["settings", "news"]) el.style.zIndex = p === id ? "2" : "1";
        el.style.display = "flex";
        tween("pane", 240, (p) => {
          el.style.left = Math.round((1 - p) * RW * 0.35) + "px";
          el.style.opacity = String(p);
        }, () => {
          if (from) $(from).style.display = "none";
        });
      } else {
        const el = $(from);
        tween("pane", 180, (p) => {
          el.style.left = Math.round(p * RW * 0.35) + "px";
          el.style.opacity = String(1 - p);
        }, () => {
          el.style.display = "none";
        });
      }
    };
    click("openSettings", () => pane("settings"));
    document.querySelectorAll(".close").forEach((e, i) => {
      e.id = "close" + i;
      click(e.id, () => pane(null));
    });
    const tour = makeTour($, root, () => store.set("tour", "1"), tween);
    click("openTour", () => {
      pane(null);
      tour.start();
    });
    click("tourNext", tour.next);
    click("tourSkip", tour.end);
    const U = { found: null, busy: false, error: "", done: !!env.updatedFrom, hidden: false };
    function paintUpdate() {
      const u = U.found, text = U.busy ? "Scarico l'aggiornamento…" : U.error && u ? U.error : u ? `È uscita la versione ${u.version} di In Time.` : U.done ? `In Time è aggiornato alla versione ${VERSION}.` : "";
      const show2 = !!text && !U.hidden;
      if (show2 !== U.shown) {
        U.shown = show2;
        $("strip").style.display = "flex";
        tween("strip", 260, (p) => {
          $("strip").style.height = Math.round(38 * (show2 ? p : 1 - p)) + "px";
        }, () => {
          if (!show2) $("strip").style.display = "none";
        });
      }
      $("stripText").textContent = text;
      $("stripNews").style.display = U.busy ? "none" : "block";
      $("stripGo").style.display = u && !U.busy ? "block" : "none";
      $("stripGo").textContent = U.error ? "Riprova" : "Aggiorna ora";
      $("stripClose").style.display = U.busy ? "none" : "block";
      $("stripClose").textContent = u ? "Più tardi" : "Chiudi";
      cls($("openNews"), "dot", !!u);
      $("version").textContent = `Versione ${VERSION}`;
      $("updState").textContent = U.error || (u ? `Disponibile la ${u.version}: premi Aggiorna ora in alto.` : U.note || "Quando esce una versione nuova te lo dice qui e in alto.");
    }
    function openNews() {
      const list = $("newsList");
      list.textContent = "";
      const all = U.found ? [{ version: U.found.version, notes: U.found.notes || [], next: true }, ...CHANGELOG_default] : CHANGELOG_default;
      for (const rel of all) {
        const box = document.createElement("div"), t = document.createElement("div");
        box.className = "rel";
        t.className = "t";
        t.textContent = `Versione ${rel.version}${rel.next ? ", da installare" : rel.version === VERSION ? ", in uso" : ""}`;
        box.appendChild(t);
        for (const n of rel.notes) {
          const d = document.createElement("div");
          d.className = "d";
          d.textContent = String(n);
          box.appendChild(d);
        }
        list.appendChild(box);
      }
      pane("news");
    }
    async function lookForUpdate(manual) {
      if (U.busy) return;
      try {
        const u = await checkUpdate(VERSION, env.feed);
        if (dead) return;
        if (u && (!U.found || U.found.version !== u.version)) U.hidden = false;
        if (manual) U.hidden = false;
        U.found = u;
        U.error = "";
        U.note = u ? "" : "Hai già l'ultima versione.";
      } catch (e) {
        S.errors.push(`update: ${e.message}`);
        if (manual) U.note = "Non riesco a controllare: verifica la connessione.";
      }
      if (!dead) paintUpdate();
    }
    async function applyUpdate() {
      const u = U.found;
      if (!u || U.busy || S.busy) return;
      if ((u.shell || 1) > env.shell) {
        if (env.openUrl) await env.openUrl(u.download);
        return;
      }
      U.busy = true;
      U.error = "";
      paintUpdate();
      try {
        await env.install(u.version, await downloadUpdate(u, env.feed), VERSION);
      } catch (e) {
        S.errors.push(`update: ${e.stack || e}`);
        U.error = e.message;
      }
      U.busy = false;
      if (!dead) paintUpdate();
    }
    click("openNews", openNews);
    click("stripNews", openNews);
    click("stripGo", applyUpdate);
    const seen = () => {
      if (U.done && env.seenUpdate) env.seenUpdate();
      U.done = false;
    };
    click("stripClose", () => {
      if (U.found) U.hidden = true;
      else seen();
      paintUpdate();
    });
    click("updCheck", () => {
      U.note = "Controllo…";
      paintUpdate();
      lookForUpdate(true);
    });
    paintUpdate();
    if (env.updatedFrom && env.seenUpdate) env.seenUpdate();
    const time = $("time");
    let drag = false, seeking = false, want = null;
    async function seek(x) {
      want = Math.max(0, Tm(x)) * TICKS;
      if (S.seq) want = Math.round(want / S.seq.tpf) * S.seq.tpf;
      if (seeking) return;
      seeking = true;
      try {
        while (want !== null) {
          const t = want;
          want = null;
          await host.seek(t);
          S.now = t;
          if (drag) S.shown = t;
        }
      } catch (e) {
        fail(e);
      }
      seeking = false;
    }
    const local = (e, el) => e.clientX - el.getBoundingClientRect().left;
    time.addEventListener("pointerdown", (e) => {
      if (!S.seq) return;
      const x = local(e, time), y = e.clientY - time.getBoundingClientRect().top, R = rows();
      const hit = S.cuts.filter((c) => {
        const a = R.video(c.track), d = x - X(c.ticks / TICKS);
        return y >= a && y < a + R.h && d > -5 && d < (c.off ? 18 : 5);
      }).sort((a, b) => Math.abs(X(a.ticks / TICKS) - x) - Math.abs(X(b.ticks / TICKS) - x))[0];
      status = { text: "", bad: false };
      S.sel = hit ? hit.id : null;
      refresh();
      if (hit) return void seek(X(hit.ticks / TICKS));
      drag = true;
      try {
        time.setPointerCapture(e.pointerId);
      } catch (err2) {
      }
      seek(x);
    });
    time.addEventListener("pointermove", (e) => {
      if (drag) seek(local(e, time));
    });
    for (const n of ["pointerup", "pointercancel"]) time.addEventListener(n, () => {
      drag = false;
    });
    time.addEventListener("wheel", (e) => {
      e.preventDefault();
      if (e.altKey || e.ctrlKey || e.metaKey) return zoom(Math.exp(-e.deltaY * 4e-3), local(e, time));
      S.t0 += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) / S.pps;
      clampView();
      S.dirty = true;
    });
    let panning = false;
    const pan = (e) => {
      S.t0 = local(e, $("over")) / OW * seqEnd() * 1.05 - W / S.pps / 2;
      clampView();
      S.dirty = true;
    };
    $("over").addEventListener("pointerdown", (e) => {
      panning = true;
      try {
        $("over").setPointerCapture(e.pointerId);
      } catch (err2) {
      }
      pan(e);
    });
    $("over").addEventListener("pointermove", (e) => {
      if (panning) pan(e);
    });
    for (const n of ["pointerup", "pointercancel"]) $("over").addEventListener(n, () => {
      panning = false;
    });
    function measure() {
      const rw = root.clientWidth, rh = root.clientHeight;
      if (rw !== RW || rh !== RH) {
        RW = rw;
        RH = rh;
        const small = rw < 820, row = $("bpmRow");
        if (small && row.parentNode !== $("head1")) $("head1").insertBefore(row, $("analyze"));
        if (!small && row.parentNode !== $("left")) $("left").insertBefore(row, $("bpmBtns"));
        cls(root, "small", small);
        cls(root, "short", rh < 300);
        tour.place();
      }
      const mh = Math.max(0, Math.min(170, $("main").clientHeight - 82)), mw = Math.round(mh * 0.8);
      if (mh !== MH) {
        MH = mh;
        MW = mh > 40 ? mw : 0;
        size(met, MW, MW ? MH : 0);
        metKey = "";
      }
      const w = time.clientWidth, h = time.clientHeight, ow = $("over").clientWidth;
      if (w === W && h === H && ow === OW) return;
      W = w;
      H = h;
      OW = ow;
      for (const [c, a, b] of [[cv, w, h], [over, ow, 14]]) {
        c.width = a * scale;
        c.height = b * scale;
        c.style.width = a + "px";
        c.style.height = b + "px";
      }
      clampView();
      S.dirty = true;
    }
    let still = 0, sampled = 0, lastFrame = clock();
    function advance() {
      const dt = Math.min(200, clock() - lastFrame);
      lastFrame = clock();
      S.decay = Math.exp(-dt / 90);
      const k = S.motion ? 1 - Math.exp(-dt / 70) : 1;
      if (S.moving && S.forward) {
        const want2 = S.now + Math.min(250, clock() - sampled) / 1e3 * TICKS, gap = want2 - S.shown;
        S.shown = !S.motion || Math.abs(gap) > TICKS / 3 ? want2 : S.shown + dt / 1e3 * TICKS + (gap - dt / 1e3 * TICKS) * 0.2;
      } else S.shown = Math.abs(S.now - S.shown) < TICKS / 500 ? S.now : S.shown + (S.now - S.shown) * k;
      if (V.t0 !== S.t0 || V.pps !== S.pps) {
        const near = Math.abs(V.pps / S.pps - 1) < 2e-3 && Math.abs(V.t0 - S.t0) * S.pps < 0.4;
        if (near || k === 1) {
          V.t0 = S.t0;
          V.pps = S.pps;
        } else {
          const a = V.t0 + (S.t0 - V.t0) * k, e0 = V.t0 + W / V.pps, e1 = S.t0 + W / S.pps, e = e0 + (e1 - e0) * k;
          V.t0 = a;
          V.pps = W / (e - a);
        }
        S.dirty = true;
      }
    }
    const nextFrame = typeof requestAnimationFrame === "function" ? (f2) => requestAnimationFrame(f2) : (f2) => setTimeout(f2, 16);
    function frame() {
      if (dead) return;
      try {
        measure();
        if (S.seq && W && !S.fitted) {
          const g = grid();
          S.fitted = true;
          S.t0 = 0;
          S.pps = g ? W / (16 * 4 * 60 / g.bpm) : W / seqEnd();
          clampView();
        }
        advance();
        runTweens();
        if (S.dirty) {
          S.dirty = false;
          draw();
        }
        paintHead();
      } catch (e) {
        fail(e);
      }
      nextFrame(frame);
    }
    async function headLoop() {
      if (dead) return;
      try {
        if (S.seq && !seeking && !S.busy) {
          const n = await host.playhead();
          still = n === S.now ? still + 1 : 0;
          if (n !== S.now) {
            S.forward = n > S.now && n - S.now < TICKS / 2;
            sampled = clock();
          }
          S.moving = n !== S.now || S.moving && still < 4;
          S.now = n;
          if (S.moving && S.follow && !drag) {
            const x = (n / TICKS - S.t0) * S.pps;
            if (x > W * 0.92 || x < 0) {
              S.t0 = n / TICKS - W * 0.08 / S.pps;
              clampView();
            }
          }
        }
      } catch (e) {
        fail(e);
      }
      setTimeout(headLoop, 50);
    }
    async function seqLoop() {
      if (dead) return;
      let wait = 800;
      if (!S.busy && !S.moving && !drag) {
        const a = Date.now();
        try {
          const q = await host.snapshot(), sig = JSON.stringify(q);
          if (!S.busy && sig !== S.sig) {
            S.sig = sig;
            setSeq(q);
          }
        } catch (e) {
          fail(e);
          wait = 4e3;
        }
        S.timing = Date.now() - a;
        wait = Math.max(wait, S.timing * 8);
      }
      setTimeout(seqLoop, wait);
    }
    refresh();
    seqLoop();
    headLoop();
    nextFrame(frame);
    if (store.get("tour") !== "1") tour.start();
    lookForUpdate(false);
    const timer = setInterval(() => lookForUpdate(false), 3 * 3600 * 1e3);
    return { S, tour, stop() {
      dead = true;
      clearInterval(timer);
      style.remove();
      root.innerHTML = "";
    } };
  }

  // src/main.js
  window.__intime = {
    version: VERSION,
    start(env) {
      const host = env.host || premiereHost(env.require("premierepro"), env.require("fs"));
      host.version = env.hostVersion;
      return startUi(host, env);
    }
  };
})();
