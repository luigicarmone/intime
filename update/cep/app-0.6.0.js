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
      function decode2(m, tableNum) {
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
        decode: decode2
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

  // src/i18n.js
  var lang = "it";
  var T = (it, en) => lang === "en" ? en : it;
  var language = () => lang;
  var setLanguage = (l) => {
    lang = l === "en" ? "en" : "it";
  };
  var fromLocale = (l) => /^it\b|^it_/i.test(l || "") ? "it" : "en";
  var fill = (html) => html.replace(/\{\{([^|{}]*)\|([^{}]*)\}\}/g, (m, it, en) => T(it, en));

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
      return { ...c, ...r, border, off: !border && Math.abs(r.delta) > tolerance };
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
        no(T("il beat cade prima dell'inizio della sequenza", "the beat falls before the start of the sequence"));
        continue;
      }
      if (c.left && c.left.transEnd || c.right && c.right.transStart) {
        no(T("c'è una transizione sul taglio", "there's a transition on the cut"));
        continue;
      }
      if ([c.left, c.right].some((i) => i && i.speed !== 1)) {
        no(T("la clip ha la velocità modificata", "the clip's speed was changed"));
        continue;
      }
      if (c.right && !c.right.still && c.right.in + move < 0) {
        no(T("la clip a destra non ha altro materiale prima del taglio", "the clip on the right has no more footage before the cut"));
        continue;
      }
      if (c.left && !c.left.still && c.left.mediaEnd != null && c.left.out + move > c.left.mediaEnd) {
        no(T("la clip a sinistra non ha altro materiale dopo il taglio", "the clip on the left has no more footage after the cut"));
        continue;
      }
      if (c.left && to - now(c.left).start < tpf) {
        no(T("la clip a sinistra sparirebbe", "the clip on the left would disappear"));
        continue;
      }
      if (c.right && now(c.right).end - to < tpf) {
        no(T("la clip a destra sparirebbe", "the clip on the right would disappear"));
        continue;
      }
      if (c.left && !c.right && c.after && to > now(c.after).start) {
        no(T("coprirebbe la clip successiva", "it would cover the next clip"));
        continue;
      }
      if (c.right && !c.left && c.before && to < now(c.before).end) {
        no(T("coprirebbe la clip precedente", "it would cover the previous clip"));
        continue;
      }
      if (c.left) edges.set(c.left, { ...now(c.left), end: to });
      if (c.right) edges.set(c.right, { ...now(c.right), start: to });
      trims.push({ cut: c, from: c.ticks, to, move });
    }
    return { trims, refused };
  }
  function summary(cuts) {
    const all = cuts.filter((c) => !c.border), off = all.filter((c) => c.off), same = /* @__PURE__ */ new Map();
    for (const c of all) same.set(c.delta, (same.get(c.delta) || 0) + 1);
    const [shift, times] = [...same].sort((a, b) => b[1] - a[1])[0] || [0, 0];
    return { all: all.length, off: off.length, worst: Math.max(0, ...off.map((c) => Math.abs(c.delta))), shift: shift && times >= 4 && times >= all.length * 0.6 ? shift : 0 };
  }
  function timecode(frame, fps, drop) {
    const two = (n) => String(n).padStart(2, "0"), base2 = Math.round(fps);
    let f2 = Math.max(0, frame);
    if (drop) {
      const d = base2 / 15, min = base2 * 60 - d, ten = min * 10 + d, r = f2 % ten;
      f2 += d * 9 * Math.floor(f2 / ten) + (r >= base2 * 60 ? d * (1 + Math.floor((r - base2 * 60) / min)) : 0);
    }
    const s = Math.floor(f2 / base2);
    return `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}${drop ? ";" : ":"}${two(f2 % base2)}`;
  }

  // src/host/cep.js
  var AUDIO = /\.(wav|wave|aif|aiff|mp3|m4a|aac|flac|ogg|oga|opus)$/i;
  var STILL = /\.(png|jpe?g|tiff?|psd|gif|bmp|webp)$/i;
  function cepHost(evaluate, readFile, decode2) {
    let live = null;
    const ask = (name, ...args) => new Promise((done, fail) => {
      const list = JSON.stringify(args).replace(/[\u007f-\uffff]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
      evaluate(`InTime.call(${JSON.stringify(name)}, ${list})`, (text2) => {
        let r;
        try {
          r = JSON.parse(text2);
        } catch (e) {
          return fail(new Error(`${T("Premiere non risponde", "Premiere doesn't answer")} (${name}: ${String(text2).slice(0, 80)}).`));
        }
        if (r.error) fail(new Error(r.error + (r.line ? ` (${T("riga", "line")} ${r.line})` : "")));
        else done(r.value);
      });
    });
    const need = () => {
      if (!live) throw new Error(T("Apri una sequenza in Premiere.", "Open a sequence in Premiere."));
      return live;
    };
    async function snapshot() {
      const q = await ask("snapshot");
      if (!q) return live = null;
      const tpf = Number(q.tpf), fps = TICKS / tpf;
      const track = (video) => (t, index) => ({ index, blind: 0, items: t.items.map((c) => {
        const at = (v) => video ? Math.round(Number(v) / tpf) * tpf : Number(v), start = at(c.start), end = at(c.end), from = Number(c.in);
        const still = !c.path || STILL.test(c.path), out = from + end - start;
        const over = (edge) => t.spans.some(([a, b]) => Number(a) <= edge && Number(b) >= edge);
        return {
          start,
          end,
          in: from,
          out,
          speed: c.speed,
          name: c.name,
          path: c.path,
          mediaId: c.mediaId || c.name,
          still,
          mediaEnd: still || !Number(c.mediaEnd) ? null : Math.max(Number(c.mediaEnd), out),
          transStart: over(start),
          transEnd: over(end)
        };
      }).sort((a, b) => a.start - b.start) });
      live = {
        id: q.id,
        name: q.name,
        drop: (q.format === 102 || q.format === 106) && Math.min(Math.abs(fps - 29.97), Math.abs(fps - 59.94)) < 0.01,
        tpf,
        zero: Math.round(Number(q.zero) / tpf) || 0,
        end: Number(q.end),
        video: q.video.map(track(true)),
        audio: q.audio.map(track(false))
      };
      return live;
    }
    const s = (n) => String(Math.round(n));
    const edges = (i) => ({ start: s(i.start), end: s(i.end), in: s(i.in), still: i.still });
    let tail = Promise.resolve();
    const queued = (fn) => (...args) => {
      const r = tail.then(() => fn(...args));
      tail = r.catch(() => {
      });
      return r;
    };
    const api = {
      name: "premiere CEP",
      trouble: "",
      get undoHint() {
        return T("Per annullare: clicca sulla timeline e premi più volte Ctrl+Z (Cmd+Z su Mac), finché i tagli tornano com'erano.", "To undo: click the timeline and press Ctrl+Z (Cmd+Z on Mac) until the cuts are back where they were.");
      },
      snapshot,
      canRead: (path) => AUDIO.test(path),
      decode: decode2,
      get formats() {
        return T("WAV, AIFF, MP3 o M4A", "WAV, AIFF, MP3 or M4A");
      },
      // Trims that keep the length are noticed when the pointer comes back to the panel; the rest, here.
      watch(cb) {
        let last = null, asking = false;
        const timer = setInterval(async () => {
          if (asking || typeof document !== "undefined" && document.hidden) return;
          asking = true;
          try {
            const now = await queued(() => ask("pulse"))();
            if (last !== null && now !== last) cb();
            last = now;
          } catch (e) {
            api.trouble = `controllo: ${e.message}`;
          }
          asking = false;
        }, 2e3);
        return () => clearInterval(timer);
      },
      async seek(ticks) {
        await ask("seek", need().id, s(Math.max(0, ticks)));
      },
      async playhead() {
        return Number(await ask("playhead", need().id));
      },
      async readFile(path) {
        const plain = path.replace(/^\\\\\?\\(UNC\\)?/, (m, unc) => unc ? "\\\\" : "");
        const raw = await new Promise((done, fail) => readFile(plain, (e, b) => e ? fail(e) : done(b)));
        return new Uint8Array(raw).buffer;
      },
      async trim(trims) {
        const before = need(), now = await snapshot();
        if (!now || now.id !== before.id) throw new Error(T("La sequenza aperta è cambiata: riprova.", "Another sequence is open now: try again."));
        const state = /* @__PURE__ */ new Map();
        const locate = (cut, it) => {
          if (!it) return null;
          const f2 = now.video[cut.track] && now.video[cut.track].items.find((x) => x.start === it.start && x.end === it.end && x.in === it.in && x.mediaId === it.mediaId);
          if (!f2) throw new Error(T("La sequenza è cambiata nel frattempo: riprova.", "The sequence has changed in the meantime: try again."));
          if (!state.has(f2)) state.set(f2, { ...f2 });
          return state.get(f2);
        };
        const jobs = trims.map((t) => ({ ...t, left: locate(t.cut, t.cut.left), right: locate(t.cut, t.cut.right) }));
        let n = 0;
        for (const { cut, to, move, left, right } of jobs) {
          const l = left && { was: edges(left), want: edges({ ...left, end: to }) }, r = right && { was: edges(right), want: edges({ ...right, start: to, in: right.still ? right.in : right.in + move }) };
          const a = await ask("cut", now.id, cut.track, (move < 0 ? [l, r] : [r, l]).filter(Boolean));
          if (!a.ok) {
            api.trouble = `taglio ${cut.frame}: ${a.got}`;
            throw new Error(T(
              `Premiere non ha spostato bene il taglio e mi sono fermato (${n} spostati su ${jobs.length}). ${a.back ? "Quel taglio è tornato com'era." : "Annulla con Ctrl+Z e controllalo."} Manda il rapporto tecnico dalle Impostazioni.`,
              `Premiere didn't move the cut properly, so I stopped (${n} of ${jobs.length} moved). ${a.back ? "That cut is back where it was." : "Undo with Ctrl+Z and check it."} Send the technical report from Settings.`
            ));
          }
          if (left) left.end = to;
          if (right) {
            right.start = to;
            if (!right.still) right.in += move;
          }
          n++;
        }
        const after = await snapshot();
        const near = (a, b, k = 0.5) => Math.abs(a - b) < after.tpf * k;
        const wrong = jobs.filter(({ cut, to, move }) => {
          const items = after.video[cut.track].items;
          return !((!cut.left || items.some((x) => near(x.end, to) && x.mediaId === cut.left.mediaId)) && (!cut.right || items.some((x) => near(x.start, to) && x.mediaId === cut.right.mediaId && (x.still || near(x.in, cut.right.in + move, 0.75)))));
        }).map((j) => j.cut);
        return { state: after, wrong, undoSteps: 1 };
      },
      async clearMarkers() {
        return ask("clearMarkers", need().id);
      },
      async markerCount() {
        return ask("markerCount", need().id);
      },
      async addMarkers(list) {
        const { id } = need();
        let n = 0;
        for (let i = 0; i < list.length; i += 100) n += await ask("addMarkers", id, list.slice(i, i + 100).map((m) => ({ at: m.ticks / TICKS, name: m.name, color: m.color })));
        return n;
      }
    };
    for (const k of ["snapshot", "seek", "playhead", "trim", "clearMarkers", "addMarkers", "markerCount"]) api[k] = queued(api[k]);
    return api;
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
    else throw new Error(T(`Formato audio a ${bits} bit non supportato.`, `${bits}-bit audio isn't supported.`));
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
        if (code !== 1 && code !== 3) throw new Error(T("Questo WAV è compresso: esportalo in PCM.", "This WAV is compressed: export it as PCM."));
        f2 = { ch: dv.getUint16(p + 10, true), sr: dv.getUint32(p + 12, true), bits: dv.getUint16(p + 22, true), float: code === 3, le: true };
      } else if (id === "data" && f2) return { ...f2, start: p + 8, bytes: size };
      p += 8 + size + (size & 1);
    }
    throw new Error(T("WAV danneggiato: mancano i dati audio.", "Damaged WAV: the audio data is missing."));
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
        if (!["NONE", "sowt", "fl32", "FL32"].includes(comp)) throw new Error(T("Questo AIFF è compresso: esportalo in WAV.", "This AIFF is compressed: export it as WAV."));
        f2 = { ch: dv.getUint16(p + 8), bits: dv.getUint16(p + 14), sr, float: /fl32/i.test(comp), le: comp === "sowt" };
      } else if (id === "SSND") data = { start: p + 16 + dv.getUint32(p + 8), bytes: size - 8 };
      p += 8 + size + (size & 1);
    }
    if (!f2 || !data) throw new Error(T("AIFF danneggiato: mancano i dati audio.", "Damaged AIFF: the audio data is missing."));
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
    if (!dec) throw new Error(T("Non riesco a leggere questo MP3: prova con un WAV.", "I can't read this MP3: try a WAV."));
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
    if (dv.byteLength < 64) throw new Error(T("Il file audio è vuoto.", "The audio file is empty."));
    const id = tag(dv, 0);
    if (id === "RIFF" || id === "RF64") return readPcm(dv, parseWav(dv), progress);
    if (id === "FORM") return readPcm(dv, parseAiff(dv), progress);
    if (id.startsWith("ID3") || dv.getUint8(0) === 255 && (dv.getUint8(1) & 230) === 226) return readMp3(buf, progress);
    throw new Error(T("Leggo solo WAV, AIFF e MP3. Esporta la canzone in WAV, oppure scrivi i BPM a mano.", "I only read WAV, AIFF and MP3. Export the song as WAV, or type the BPM."));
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
    if (duration < 8) return { error: T("La canzone è troppo corta per trovare i BPM: scrivili a mano.", "The song is too short to find the BPM."), wave, duration };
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

  // src/core/sha256.js
  function sha256(text2) {
    const src = unescape(encodeURIComponent(text2)), n = src.length, words = new Uint32Array(((n + 8 >> 6) + 1) * 16);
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
    if (!r.ok) throw new Error(T("Non riesco a controllare gli aggiornamenti: riprova più tardi.", "I can't check for updates: try again later."));
    const u = await r.json();
    if (!/^\d+\.\d+\.\d+$/.test(u.version) || !/^[0-9a-f]{64}$/.test(u.sha256)) throw new Error(T("Aggiornamento non verificabile.", "This update can't be verified."));
    return newer(u.version, current) ? u : null;
  }
  async function downloadUpdate(u, feed = FEED) {
    const r = await fetch(`${feed}app-${u.version}.js`);
    if (!r.ok) throw new Error(T("Download dell'aggiornamento non riuscito: riprova.", "The update didn't download: try again."));
    const code = await r.text();
    if (sha256(code) !== u.sha256) throw new Error(T("Il file scaricato è danneggiato: riprova.", "The downloaded file is damaged: try again."));
    return code;
  }

  // src/view/app.html
  var app_default = `<div id="update"><div id="updateText"></div><div class="btn" id="updateGo">{{Aggiorna ora|Update now}}</div></div>
<div id="top"><div id="where"></div><div class="link" id="more">{{Impostazioni|Settings}}</div></div>
<div id="message"><div id="words"><div id="title"></div><div id="detail"></div></div><div class="btn main" id="done">{{Fatto|Done}}</div></div>
<div id="work"><div id="prog"></div></div>
<div id="main" tabindex="0">
  <div id="frames"><div class="shot"><div class="pic" id="picOut"></div><div class="nm" id="nameOut"></div></div><div class="shot in"><div class="pic" id="picIn"></div><div class="nm" id="nameIn"></div></div></div>
  <div id="side">
    <div id="say"><div id="verdict"></div><div id="tc"></div></div>
    <div id="film"></div>
    <div id="why"></div>
    <div id="act"><div class="btn step" id="prev">‹</div><div class="btn main" id="move"></div><div class="btn step" id="next">›</div></div>
  </div>
</div>
<div id="markRow"><div class="btn" id="onlyMarks"></div></div>
<div id="band"><div id="bars"></div><div id="sum"><div id="total"></div><div class="btn" id="gridMove">{{Sposta i beat|Move the beats}}</div><div class="btn" id="fixAll"></div></div></div>
<div id="options">
  <div id="view">
    <div id="lane"><div id="ruler"></div><div id="strip"></div><div id="names"></div></div>
    <div class="bar"><div class="btn sq" id="panBack">‹</div><div class="btn sq" id="panFwd">›</div><div class="btn sq" id="zoomOut">−</div><div class="btn sq" id="zoomIn">+</div><div class="btn" id="whole">{{Vedi tutto|See it all}}</div></div>
  </div>
  <div class="card" id="cardSong"><div class="about"><div class="name">{{Canzone da seguire|Song to follow}}</div></div><div class="tools" id="songs"></div></div>
  <div class="card" id="cardShift"><div class="about"><div class="name">{{Le linee non cadono sui colpi?|The lines don't fall on the hits?}}</div><div class="help">{{Spostale un po' alla volta. Oppure metti il playhead su un colpo e portaci una linea.|Nudge them a little at a time. Or put the playhead on a hit and bring a line there.}}</div></div>
    <div class="tools"><div class="btn" id="nudgeBack">{{‹ Prima|‹ Earlier}}</div><div class="btn" id="nudgeFwd">{{Dopo ›|Later ›}}</div><div class="btn" id="oneHere">{{Al playhead|To the playhead}}</div></div></div>
  <div class="card" id="cardBpm"><div class="about"><div class="name">{{Le linee sono troppe o troppo poche?|Too many lines, or too few?}}</div><div class="help">{{Dimezzale o raddoppiale. Se conosci i BPM della canzone, scrivili.|Halve or double them. If you know the song's BPM, type it.}}</div></div>
    <div class="tools"><div class="btn" id="halve">{{Metà|Half}}</div><div class="btn" id="double">{{Doppio|Double}}</div><div id="bpmSlot"></div><div class="btn" id="bpmOk">{{Usa BPM|Use BPM}}</div></div></div>
  <div class="card"><div class="about"><div class="name">{{Dove devono cadere i tagli|Where cuts should fall}}</div></div>
    <div class="tools"><div class="pick" id="div-bar">{{ogni 4 beat|every 4 beats}}</div><div class="pick" id="div-beat">{{su ogni beat|on every beat}}</div><div class="pick" id="div-half">{{anche a metà|on half beats too}}</div></div></div>
  <div class="card"><div class="about"><div class="name">{{Quando segnalare un taglio|When to flag a cut}}</div><div class="help">{{Se è lontano dal beat almeno di:|If it misses the beat by at least:}}</div></div>
    <div class="tools"><div class="pick" id="tol-0">{{1 fotogramma|1 frame}}</div><div class="pick" id="tol-1">2</div><div class="pick" id="tol-2">3</div></div></div>
  <div class="card"><div class="about"><div class="name">{{Marker sul righello di Premiere|Markers on Premiere's ruler}}</div></div>
    <div class="tools"><div class="pick" id="marksOff">{{nessuno|none}}</div><div class="pick" id="marksBar">{{uno ogni 4 beat|one every 4 beats}}</div><div class="pick" id="marksBeat">{{tutti i beat|every beat}}</div></div></div>
  <div class="card"><div class="about"><div class="name">{{Lingua|Language}}</div></div>
    <div class="tools"><div class="pick" id="lang-it">Italiano</div><div class="pick" id="lang-en">English</div></div></div>
  <div id="foot"><div class="link" id="listen">{{Ritrova i beat da capo|Find the beats again}}</div><div class="link" id="report">{{Copia rapporto tecnico|Copy technical report}}</div><div id="version"></div><div class="link" id="check">{{Cerca aggiornamenti|Check for updates}}</div></div>
</div>
`;

  // src/view/app.css
  var app_default2 = '/* Only what UXP is known to handle: flexbox, system fonts, plain flow. Nothing is stacked over a video or a text\n   field, which UXP draws above the rest. Yellow = to be moved, and the button that moves it. Green = all done. */\nhtml, body { margin: 0; padding: 0; width: 100%; height: 100%; background-color: #141414; }\n#root { display: flex; flex-direction: column; width: 100%; height: 100%; box-sizing: border-box; overflow-x: hidden; overflow-y: auto; background-color: #141414; color: #f2f2f2; font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif; font-size: 13px; line-height: 17px; }\n#root > div { flex-shrink: 0; }\n.btn { flex-shrink: 0; height: 28px; line-height: 28px; padding: 0 12px; margin-right: 6px; background-color: #2b2b2b; color: #f2f2f2; white-space: nowrap; text-align: center; cursor: pointer; }\n.btn:hover { background-color: #3d3d3d; }\n.btn.sq { width: 28px; padding: 0; font-size: 15px; }\n.btn.main { height: 44px; line-height: 44px; margin: 0; background-color: #ffd43b; color: #141414; font-size: 15px; font-weight: 700; }\n.btn.main:hover { background-color: #ffe071; }\n.btn.main.idle { background-color: #232323; color: #a0a0a0; font-weight: 400; cursor: default; }\n.link { flex-shrink: 0; color: #c4c4c4; cursor: pointer; white-space: nowrap; }\n.link:hover { color: #ffffff; }\n.btn:focus, .link:focus, .pick:focus { outline: 2px solid #ffffff; }\n#main:focus { outline: none; }\n\n#update { display: none; flex-direction: row; align-items: center; padding: 6px 10px 6px 16px; background-color: #333333; }\n#updateText { flex: 1 1 0; }\n#top { display: flex; flex-direction: row; padding: 11px 16px; color: #ababab; }\n#where { flex: 1 1 0; min-width: 0; margin-right: 12px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }\n#message { display: none; flex-direction: row; align-items: center; padding: 2px 16px 14px 16px; }\n#words { flex: 1 1 0; min-width: 0; margin-right: 14px; }\n#title { font-size: 20px; line-height: 26px; font-weight: 700; }\n#title.bad { color: #ff8f7d; }\n#detail { margin-top: 2px; color: #bdbdbd; }\n#message .btn.main { padding: 0 22px; }\n#work { display: none; height: 4px; margin: 0 16px 14px 16px; background-color: #333333; }\n#prog { width: 0; height: 4px; background-color: #ffd43b; }\n\n#main { display: none; flex-direction: column; }\n#frames { display: flex; flex-direction: row; }\n.shot { flex: 1 1 0; min-width: 0; }\n.shot.in { margin-left: 4px; }\n.pic { display: flex; align-items: center; justify-content: center; overflow: hidden; background-color: #000000; color: #a0a0a0; text-align: center; font-size: 12px; }\n.pic .none { padding: 0 16px; }\n.nm { padding: 6px 16px 0 16px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: #c4c4c4; }\n.shot.in .nm { padding-left: 0; }\n#side { flex-shrink: 0; padding: 12px 16px 16px 16px; }\n#say { display: flex; flex-direction: row; align-items: baseline; }\n#verdict { flex: 1 1 0; min-width: 0; font-size: 24px; line-height: 30px; font-weight: 700; }\n#verdict.good { color: #58d68d; }\n#tc { flex-shrink: 0; margin-left: 10px; color: #ababab; }\n#film { height: 88px; margin-top: 6px; position: relative; }\n.lb { position: absolute; width: 60px; margin-left: -30px; text-align: center; font-size: 12px; line-height: 16px; font-weight: 700; }\n.lb.beat { top: 0; color: #ffd43b; } .lb.cut { top: 70px; }\n.svg { position: absolute; left: 0; top: 18px; }\n#why { display: none; margin-top: 4px; color: #ffd98a; }\n#act { display: flex; flex-direction: row; margin-top: 12px; }\n#act .main { flex: 1 1 0; margin: 0 6px; }\n#act .step { width: 44px; height: 44px; line-height: 42px; margin: 0; padding: 0; font-size: 20px; }\n\n#markRow { display: none; padding: 0 16px 14px 16px; }\n#markRow .btn { flex: 1 1 0; margin: 0; height: 34px; line-height: 34px; }\n#band { display: none; margin-top: auto; padding: 14px 16px; background-color: #1f1f1f; }\n#bars { height: 34px; cursor: pointer; }\n#sum { display: flex; flex-direction: row; align-items: center; margin-top: 10px; min-height: 30px; }\n#total { flex: 1 1 0; min-width: 0; margin-right: 10px; color: #c4c4c4; }\n#sum .btn { margin: 0 0 0 6px; box-sizing: border-box; height: 30px; border: 1px solid #ffd43b; background-color: #1f1f1f; color: #ffd43b; font-weight: 700; }\n#sum .btn:hover { background-color: #3a3313; }\n#band.good { background-color: #58d68d; }\n#band.good #total { color: #03190c; font-weight: 700; }\n\n/* Low and wide, as when docked beside the timeline: pictures on the left, words on the right. */\n.wide #main { flex-direction: row; }\n.wide #frames { flex: 1 1 0; min-width: 0; }\n.wide #side { width: 44%; box-sizing: border-box; padding-top: 0; }\n.wide #verdict { font-size: 20px; line-height: 26px; }\n.wide #band { padding: 10px 16px; }\n.slim #verdict { font-size: 20px; line-height: 26px; }\n\n/* Settings: a page of its own. The timeline stays on top to check the beats while they are being moved. */\n#options { display: none; padding: 0 16px 12px 16px; }\n#lane { position: relative; overflow: hidden; background-color: #0b0b0b; cursor: pointer; }\n#ruler { position: relative; height: 20px; overflow: hidden; color: #979797; font-size: 10px; }\n.tick { position: absolute; top: 0; line-height: 20px; white-space: nowrap; }\n#strip { overflow: hidden; }\n#names { position: absolute; left: 0; top: 0; width: 100%; height: 0; }\n.cn { position: absolute; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: #ffffff; font-size: 11px; }\n.bar { display: flex; flex-direction: row; justify-content: flex-end; margin: 8px 0 10px 0; }\n.bar .btn { margin: 0 0 0 4px; }\n.card { display: flex; flex-direction: row; align-items: center; padding: 10px 0; border-top: 1px solid #333333; }\n.about { flex: 1 1 0; min-width: 0; margin-right: 14px; }\n.name { font-weight: 700; }\n.help { margin-top: 1px; color: #ababab; font-size: 12px; line-height: 16px; }\n.tools { display: flex; flex-direction: row; flex-wrap: wrap; align-items: center; flex-shrink: 0; }\n.tools .btn { margin: 0 0 0 4px; }\n.pick { flex-shrink: 0; height: 28px; line-height: 28px; padding: 0 12px; margin-left: 2px; background-color: #2b2b2b; color: #c4c4c4; white-space: nowrap; cursor: pointer; }\n.pick:hover { background-color: #3d3d3d; }\n.pick.on { background-color: #ffd43b; color: #141414; font-weight: 700; }\n#songs .pick { max-width: 220px; overflow: hidden; text-overflow: ellipsis; }\n#bpmSlot { margin-left: 4px; }\n#bpmSlot input { box-sizing: border-box; width: 64px; height: 28px; margin: 0; padding: 0 8px; background-color: #0b0b0b; color: #ffffff; border: 1px solid #5c5c5c; border-radius: 0; }\n.slim .card { flex-direction: column; align-items: flex-start; } .slim .about { flex: 0 0 auto; margin: 0 0 8px 0; }\n.slim .tools { margin-left: -4px; }\n.slim .pick { padding: 0 9px; }\n#foot { display: flex; flex-direction: row; flex-wrap: wrap; padding-top: 12px; border-top: 1px solid #333333; font-size: 12px; }\n#foot .link, #version { margin: 0 16px 4px 0; } #version { color: #979797; white-space: nowrap; }\n';

  // src/host/otio.js
  function urlOf(path) {
    if (/^data:/.test(path)) return path;
    const p = path.replace(/^\\\\\?\\(UNC\\)?/, (m, unc) => unc ? "\\\\" : "").replace(/\\/g, "/");
    const code = p.split("/").map((s, i) => /^[a-z]:$/i.test(s) && i < 2 ? s : encodeURIComponent(s)).join("/");
    return p.startsWith("//") ? "file:" + code : p.startsWith("/") ? "file://" + code : "file:///" + code;
  }

  // src/view/picture.js
  function picture(box) {
    let now = "", url = "", el = null, video = null, wanted = 0;
    const clear = () => {
      if (video) {
        try {
          video.pause();
          video.src = "";
        } catch (e) {
        }
      }
      el = video = null;
      url = "";
      box.innerHTML = "";
    };
    const say = (t) => {
      clear();
      const d = document.createElement("div");
      d.className = "none";
      d.textContent = t;
      box.appendChild(d);
    };
    function fit(el2, w, h) {
      const W = box.clientWidth, H = box.clientHeight;
      if (!w || !h || !W || !H) return;
      const k = Math.min(W / w, H / h);
      const a = Math.round(w * k) + "px", b = Math.round(h * k) + "px";
      if (el2.style.width !== a) el2.style.width = a;
      if (el2.style.height !== b) el2.style.height = b;
    }
    const refit = () => {
      if (el && el.size) fit(el.node, ...el.size());
    };
    function settle() {
      refit();
      if (!video || !el.size) return;
      const goal = Math.max(0, video.duration > 0 ? Math.min(wanted, video.duration - 1e-3) : wanted);
      if (Math.abs(video.currentTime - goal) > 5e-3) video.currentTime = goal;
    }
    function show2(item, at) {
      const key = item ? `${item.path} ${at}` : "vuoto";
      if (key === now) return settle();
      now = key;
      wanted = at;
      if (!item) return say(T("Niente clip", "No clip"));
      if (!item.path) return say(T("Titolo o sequenza: nessuna anteprima", "Title or sequence: no preview"));
      const src = urlOf(item.path);
      if (video && src === url) return settle();
      clear();
      url = src;
      const node = document.createElement(item.still ? "img" : "video"), mine = el = { node, size: null };
      const lost = () => {
        if (el === mine) say(T("Anteprima non disponibile per questo formato", "No preview for this format"));
      };
      node.addEventListener("error", lost);
      if (item.still) node.addEventListener("load", () => {
        mine.size = () => [node.naturalWidth, node.naturalHeight];
        if (el === mine) refit();
      });
      else {
        video = node;
        node.muted = true;
        node.preload = "auto";
        for (const e of ["loadedmetadata", "loadeddata"]) node.addEventListener(e, () => {
          mine.size = () => [node.videoWidth, node.videoHeight];
          if (el === mine) settle();
        });
        node.addEventListener("seeked", () => {
          if (el === mine) refit();
        });
        setTimeout(() => {
          if (!mine.size) lost();
        }, 6e3);
      }
      box.appendChild(node);
      node.src = src;
      if (node.load) node.load();
    }
    return { show: show2, refit, stop: clear };
  }

  // CHANGELOG.json
  var CHANGELOG_default = [
    {
      version: "0.6.0",
      notes: [
        "Il pannello è anche in inglese: segue la lingua di Premiere, e la cambi nelle Impostazioni.",
        "The panel now speaks English too: it follows Premiere's language, and you can change it in Settings."
      ]
    },
    {
      version: "0.5.1",
      notes: [
        'Pulsante nuovo: "Metti solo i marker" segna i beat sul righello senza toccare i tagli, e poi li toglie.',
        "Se la canzone non si può usare, il pannello dice perché.",
        "Gli errori non restano più nascosti in cima alla pagina.",
        "Versione a parte per Premiere 2025 (dalla 25.0): si aggiorna da sola come questa."
      ]
    },
    {
      version: "0.5.0",
      notes: [
        "Interfaccia nuova: un taglio alla volta, con il fotogramma che esce, quello che entra e la pellicola che mostra dov'è il beat.",
        "Sposti il taglio con un pulsante e passi da solo al successivo. In basso ci sono tutti i tagli, e il pulsante per spostarli tutti.",
        "Quando è tutto a tempo diventa verde.",
        "Marker e regole per i tagli sono nelle Impostazioni."
      ]
    },
    {
      version: "0.4.1",
      notes: [
        "Impostazioni rifatte: una schermata sola, con la timeline ingrandita sempre in vista per controllare i beat mentre li sposti.",
        "Timeline: quando ingrandisci puoi scorrere avanti e indietro."
      ]
    },
    {
      version: "0.4.0",
      notes: [
        "Premiere non si chiude più di continuo: la sequenza viene letta con una sola richiesta, e solo quando cambia.",
        "Interfaccia nuova: una timeline come quella di Premiere, con le clip, la canzone e i tagli fuori tempo in arancione.",
        "Per ogni taglio: le due clip, il timecode della sequenza e di quanti fotogrammi sbaglia. Lo correggi da lì, o li correggi tutti insieme.",
        "Trova i BPM da solo appena metti la canzone. Se sbaglia il primo beat, lo metti dov'è il playhead.",
        "Se quasi tutti i tagli sbagliano della stessa misura, propone di spostare i beat invece dei tagli.",
        "Riconosce le transizioni e lascia com'erano i tagli che le hanno."
      ]
    },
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
  var QUIET = 700;
  var WAVE = 58;
  var INK = "#03190c";
  var store = { get: (k) => {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  }, set: (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch (e) {
    }
  } };
  var base = (p) => p.split(/[\\/]/).pop();
  var many = (n, one, more) => `${n} ${n === 1 ? one : more}`;
  var comma = (n, d = 2) => String(+n.toFixed(d)).replace(".", T(",", "."));
  var cutsOf = (n) => many(n, T("taglio", "cut"), T("tagli", "cuts"));
  var framesOf = (n) => many(n, T("fotogramma", "frame"), T("fotogrammi", "frames"));
  var esc = (v) => String(v).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  var text = (id, v) => {
    const el = $(id);
    if (el.textContent !== v) el.textContent = v;
  };
  var show = (id, on, how = "flex") => {
    const v = on ? how : "none", el = $(id);
    if (el.style.display !== v) el.style.display = v;
  };
  var wait = (ms) => new Promise((r) => setTimeout(r, ms));
  function startUi(host, env) {
    let live;
    const run = (page) => {
      setLanguage(store.get("intime.lang") || fromLocale(env.locale || navigator.language));
      if (env.onLanguage) env.onLanguage(language());
      live = panel(host, { ...env, page, relaunch: (l) => {
        store.set("intime.lang", l);
        live.stop();
        run("options");
      } });
    };
    run();
    return { get S() {
      return live.S;
    }, stop: () => live.stop() };
  }
  function panel(host, env) {
    const { root } = env;
    let dead = false;
    const style = document.createElement("style");
    style.textContent = app_default2;
    document.head.appendChild(style);
    root.innerHTML = fill(app_default);
    const S = {
      seq: null,
      sig: "",
      songs: [],
      song: null,
      info: null,
      // info: { bpm, first, drift, wave }
      cuts: [],
      sum: summary([]),
      hard: /* @__PURE__ */ new Map(),
      // hard: cut id -> why it can't be moved
      sel: null,
      at: 0,
      div: ["bar", "half"].find((d) => d === store.get("intime.div")) || "beat",
      tol: Number(store.get("intime.tol")) || 0,
      marks: "off",
      busy: false,
      progress: null,
      note: null,
      zoom: null,
      tried: /* @__PURE__ */ new Set(),
      errors: [],
      timing: 0
    };
    const visible = () => root.clientWidth > 0 && !document.hidden;
    const grid = () => S.song && S.info && S.info.bpm ? { bpm: S.info.bpm, first: S.info.first, parts: S.song.parts } : null;
    const mine = () => S.cuts.filter((c) => !c.border);
    const off = () => mine().filter((c) => c.off);
    const fixable = () => off().filter((c) => !S.hard.has(c.id));
    const chosen = () => S.cuts.find((c) => c.id === S.sel);
    const tc = (ticks) => timecode(Math.round(ticks / S.seq.tpf) + (S.seq.zero || 0), TICKS / S.seq.tpf, S.seq.drop);
    function fail(e) {
      S.errors.push(`${(/* @__PURE__ */ new Date()).toISOString()} ${e.stack || e}`);
      S.errors = S.errors.slice(-10);
      S.note = { title: T("Qualcosa non è andato", "Something went wrong"), detail: e.message || String(e), kind: "bad" };
    }
    async function job(fn) {
      if (S.busy) return;
      const said = S.note;
      S.busy = true;
      paint();
      try {
        await fn();
      } catch (e) {
        fail(e);
      }
      if (S.note && S.note !== said) root.scrollTop = 0;
      S.busy = false;
      S.progress = null;
      paint();
      if (stale) read();
    }
    const pack = (v) => Array.from(v, (x) => String.fromCharCode(48 + Math.round(Math.min(1, x) * 70))).join("");
    const unpack = (s) => Float32Array.from(s, (c) => (c.charCodeAt(0) - 48) / 70);
    function remember() {
      const i = S.info, w = i.wave && { rate: i.wave.rate, all: pack(i.wave.all), bass: pack(i.wave.bass) };
      store.set("intime:" + S.song.path, JSON.stringify({ ...i, wave: w }));
    }
    function recall(path) {
      try {
        const i = JSON.parse(store.get("intime:" + path));
        if (i && i.wave) i.wave = { rate: i.wave.rate, all: unpack(i.wave.all), bass: unpack(i.wave.bass) };
        return i;
      } catch (e) {
        return null;
      }
    }
    function findSongs(seq) {
      const by = /* @__PURE__ */ new Map(), best = /* @__PURE__ */ new Map();
      for (const t of seq.audio) for (const it of t.items) {
        if (!host.canRead(it.path) || it.speed !== 1) continue;
        const k = it.path + "|" + t.index, s = by.get(k) || { path: it.path, total: 0, parts: [] };
        s.total += it.end - it.start;
        s.parts.push({ start: it.start / TICKS, end: it.end / TICKS, in: it.in / TICKS });
        by.set(k, s);
      }
      for (const s of by.values()) if (!best.has(s.path) || best.get(s.path).total < s.total) best.set(s.path, s);
      const list = [...best.values()].sort((a, b) => b.total - a.total);
      list.forEach((s) => s.parts.sort((a, b) => a.start - b.start));
      return list;
    }
    async function setSeq(seq) {
      const other = !seq || !S.seq || seq.id !== S.seq.id, path = !other && S.song ? S.song.path : null;
      if (other) {
        S.sel = null;
        S.at = 0;
      }
      S.seq = seq;
      S.sig = JSON.stringify(seq);
      S.note = S.done = null;
      S.songs = seq ? findSongs(seq) : [];
      pickSong(S.songs.find((s) => s.path === path) || S.songs[0] || null);
      if (other) {
        S.zoom = null;
        S.marks = seq && await host.markerCount() ? store.get("intime.marks") || "beat" : "off";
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
      S.hard = new Map(S.cuts.length ? planFixes(S.cuts.filter((c) => c.off), S.seq.tpf).refused.map((r) => [r.cut.id, r.why]) : []);
      S.sum = summary(mine());
      if (!mine().some((c) => c.id === S.sel)) {
        const l = off().length ? off() : mine(), c = l.find((x) => x.ticks >= S.at) || l[0];
        S.sel = c ? c.id : null;
        if (c) S.at = c.ticks;
      }
      paint();
    }
    const setInfo = (change) => job(async () => {
      S.info = { first: S.song.parts[0].in, drift: 0, ...S.info, ...change };
      S.note = S.done = null;
      remember();
      rejudge();
      if (S.marks !== "off") await putMarks(S.marks);
    });
    const listen = () => job(async () => {
      const song = S.song, step2 = async (p) => {
        if (Math.abs(p - (S.progress || 0)) > 0.02) {
          S.progress = p;
          paintWork();
        }
      };
      S.tried.add(song.path);
      S.note = null;
      S.progress = 0;
      paint();
      const file = await host.readFile(song.path);
      let audio;
      try {
        audio = await decodeAudio(file, (p) => step2(p * 0.6));
      } catch (e) {
        if (!host.decode) throw e;
        try {
          audio = await host.decode(file);
        } catch (x) {
          throw new Error(T("Non riesco a leggere questa canzone: esportala in WAV e rimettila sulla timeline.", "I can't read this song: export it as WAV and put it back on the timeline."));
        }
      }
      const r = await analyze(audio, (p) => step2(0.6 + p * 0.4));
      if (dead || !S.song || S.song.path !== song.path) return;
      if (r.error) {
        S.info = { ...S.info, wave: r.wave };
        S.note = { title: T("Non riesco a trovare il tempo", "I can't find the tempo"), detail: `${r.error} ${T("Scrivi tu i BPM.", "Type the BPM yourself.")}`, kind: "bad" };
        openOptions(true);
        return;
      }
      S.info = { bpm: r.bpm, first: r.first, drift: r.drift, wave: r.wave };
      remember();
      rejudge();
      if (S.marks !== "off") await putMarks(S.marks);
    });
    const fix = (cuts) => job(async () => {
      const { trims, refused } = planFixes(cuts, S.seq.tpf);
      if (!trims.length) {
        S.note = { title: T("Nessun taglio spostato", "No cuts moved"), detail: why(refused), kind: "bad" };
        return;
      }
      const r = await host.trim(trims), blind = r.state.video.some((t) => t.blind);
      await setSeq(r.state);
      if (r.wrong.length) {
        S.errors.push(`trim: ${r.wrong.length}/${trims.length} diversi dal previsto`);
        S.note = { title: T("Controlla il montaggio", "Check your edit"), detail: T(`Premiere ha spostato ${cutsOf(r.wrong.length)} in modo diverso dal previsto. Annulla con Cmd+Z (Ctrl+Z su Windows).`, `Premiere moved ${cutsOf(r.wrong.length)} differently than expected. Undo with Cmd+Z (Ctrl+Z on Windows).`), kind: "bad" };
        return;
      }
      const undo = host.undoHint ? host.undoHint : r.undoSteps > 1 ? T(`Per annullare premi ${r.undoSteps} volte Cmd+Z in Premiere (Ctrl+Z su Windows).`, `To undo, press Cmd+Z ${r.undoSteps} times in Premiere (Ctrl+Z on Windows).`) : T("Per annullare: Cmd+Z in Premiere (Ctrl+Z su Windows).", "To undo: Cmd+Z in Premiere (Ctrl+Z on Windows).");
      S.done = `${trims.length === 1 ? T("Taglio spostato", "Cut moved") : T(`${trims.length} tagli spostati`, `${trims.length} cuts moved`)}. ${undo}${blind ? T(" Ci sono transizioni: controlla che siano rimaste al loro posto.", " There are transitions: check that they stayed in place.") : ""}`;
      paint();
      if (trims.length === 1 && chosen() && chosen().off) await host.seek(chosen().ticks);
    });
    const why = (refused) => [...new Set(refused.map((r) => r.why))].join("; ") + ".";
    const placeMarks = (kind) => job(async () => {
      S.note = S.done = null;
      if (kind !== "off" && !grid()) {
        S.note = { title: T("Prima servono i beat", "The beats come first"), detail: T("Metti la canzone sulla timeline, oppure scrivi i BPM in Impostazioni.", "Put the song on the timeline, or type the BPM in Settings."), kind: "bad" };
        return;
      }
      const n = await putMarks(kind);
      if (kind === "off") S.note = { title: T("Marker tolti", "Markers removed"), detail: T("Ho tolto solo quelli di In Time.", "Only the ones In Time had added.") };
      else if (n === 0) S.note = { title: T("Nessun marker da mettere", "No markers to add"), detail: T("In quel punto della canzone non cadono beat.", "No beats fall in that part of the song."), kind: "bad" };
      else if (n) S.note = { title: many(n, T("marker messo", "marker added"), T("marker messi", "markers added")), detail: T("Sono sul righello della timeline. I tagli non sono stati toccati.", "They're on the timeline ruler. Your cuts weren't touched.") };
    });
    async function putMarks(kind) {
      let placed;
      if (kind === "off") await host.clearMarkers();
      else {
        const g = grid(), list = [], seen2 = /* @__PURE__ */ new Set();
        for (const p of S.song.parts) for (const l of lines(g, Math.max(0, p.start), p.end - 1e-3, kind)) {
          const q = position(l.beat), start = q.beat === 1;
          let name = `Beat ${Math.round(l.beat) + 1}`;
          for (let n2 = 2; seen2.has(name); n2++) name = name.replace(/( \(\d+\))?$/, ` (${n2})`);
          seen2.add(name);
          list.push({ ticks: Math.round(l.t * TICKS / S.seq.tpf) * S.seq.tpf, name, color: start ? 1 : 6 });
        }
        if (list.length > 1500) {
          S.note = { title: T("Troppi marker sulla timeline", "Too many markers on the timeline"), detail: T(`Sarebbero ${list.length}. Scegli "uno ogni 4 beat".`, `There would be ${list.length}. Choose "one every 4 beats".`), kind: "bad" };
          return;
        }
        await host.clearMarkers();
        const n = await host.addMarkers(list);
        if (n !== list.length) throw new Error(T(`Premiere ha messo ${n} marker su ${list.length}.`, `Premiere added ${n} of ${list.length} markers.`));
        placed = n;
      }
      S.marks = kind;
      if (kind !== "off") store.set("intime.marks", kind);
      return placed;
    }
    const go = (c) => job(async () => {
      S.sel = c.id;
      S.at = c.ticks;
      S.note = S.done = null;
      if (S.zoom) {
        const t = c.ticks / TICKS, h = (S.zoom[1] - S.zoom[0]) / 2;
        if (t < S.zoom[0] + h / 4 || t > S.zoom[1] - h / 4) centre(t, h);
      }
      paint();
      await host.seek(c.ticks);
    });
    function step(dir) {
      const l = off().length ? off() : mine(), i = l.findIndex((c) => c.id === S.sel);
      if (!l.length) return;
      const after = l.findIndex((c) => c.ticks > S.at), to = i >= 0 ? i + dir : dir > 0 ? after : (after < 0 ? l.length : after) - 1;
      go(l[(to + l.length) % l.length]);
    }
    function centre(t, half) {
      const end = Math.max(1, S.seq.end / TICKS);
      if (half * 2 >= end) S.zoom = null;
      else {
        const a = Math.min(Math.max(0, t - half), end - half * 2);
        S.zoom = [a, a + half * 2];
      }
    }
    function zoom(by) {
      if (!S.seq || !grid()) return;
      const [a, b] = range(), c = S.cuts.find((x) => x.id === S.sel), least = 120 / S.info.bpm;
      centre(c ? c.ticks / TICKS : (a + b) / 2, Math.max(least, (b - a) / 2 * by));
      paint();
    }
    const formats = () => host.formats || T("WAV, AIFF o MP3", "WAV, AIFF or MP3");
    function sentence() {
      if (S.progress !== null) return { title: T("Ascolto la canzone…", "Listening to the song…"), detail: T("Cerco dove cadono i beat.", "Finding where the beats fall.") };
      if (S.note) return S.note;
      if (open) return { title: T("Impostazioni", "Settings"), detail: grid() ? T("Le linee sulla timeline sono i beat: devono cadere sui colpi della canzone.", "The lines on the timeline are the beats: they should fall on the song's hits.") : "" };
      if (!S.seq) return { title: T("Apri una sequenza", "Open a sequence"), detail: T("In Time controlla la sequenza aperta in Premiere.", "In Time checks the sequence that's open in Premiere.") };
      if (!S.song) {
        const l = S.seq.audio.flatMap((t) => t.items), slow = l.find((i) => host.canRead(i.path)), other = l.find((i) => i.path && !/\.(mp4|mov|mxf|avi|mkv|mts|m2ts|webm)$/i.test(i.path));
        if (slow) return { title: T("La canzone ha la velocità modificata", "The song's speed was changed"), detail: T(`Riporta "${base(slow.path)}" al 100%.`, `Set "${base(slow.path)}" back to 100%.`) };
        if (other) return { title: T("Non leggo questo formato", "I can't read this format"), detail: `"${base(other.path)}": ${T("convertila in WAV e rimettila sulla timeline.", "convert it to WAV and put it back on the timeline.")}` };
        if (l.length) return { title: T("Non trovo la canzone", "I can't find the song"), detail: `${T("Sulle tracce audio vedo solo l'audio dei video o clip senza file. Serve la canzone come file a parte:", "The audio tracks only have sound from videos, or clips without a file. The song has to be a file of its own:")} ${formats()}.` };
      }
      if (!S.song) return { title: T("Metti la canzone sulla timeline", "Put the song on the timeline"), detail: `${T("Trascinala su una traccia audio:", "Drag it onto an audio track:")} ${formats()}.` };
      if (!grid()) return { title: T("Scrivi i BPM della canzone", "Type the song's BPM"), detail: T("Li trovi e li cambi in Impostazioni.", "You can set it in Settings.") };
      if (!S.seq.video.some((t) => t.items.length)) return { title: T("Non ci sono ancora clip video", "No video clips yet"), detail: T("Monta i primi tagli: li controllo da solo.", "Make your first cuts: they're checked automatically.") };
      if (!S.sum.all) return { title: T("Non ci sono ancora tagli", "No cuts yet"), detail: T("Appena tagli il video li controllo da solo.", "As soon as you cut the video, they're checked automatically.") };
      return null;
    }
    function paintWork() {
      show("work", S.progress !== null, "block");
      $("prog").style.width = Math.round((S.progress || 0) * 100) + "%";
    }
    const pics = [picture($("picOut")), picture($("picIn"))];
    const svg = (w, h, inside, cls = "") => `<svg xmlns="http://www.w3.org/2000/svg" class="${cls}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${inside}</svg>`;
    const rect = (x, y, w, h, fill2) => `<rect x="${+x.toFixed(1)}" y="${y}" width="${+Math.max(0.5, w).toFixed(1)}" height="${h}" fill="${fill2}"/>`;
    function paintCut() {
      const c = chosen(), half = S.seq.tpf / 2, n = Math.abs(c.delta), hard = c.off && S.hard.get(c.id);
      pics[0].show(c.left, c.left && (c.left.in + (c.ticks - half - c.left.start) * c.left.speed) / TICKS);
      pics[1].show(c.right, c.right && (c.right.in + half * c.right.speed) / TICKS);
      text("nameOut", c.left ? c.left.name : T("vuoto", "empty"));
      text("nameIn", c.right ? c.right.name : T("vuoto", "empty"));
      text("verdict", n ? `${framesOf(n)} ${c.delta > 0 ? T("in ritardo", "late") : T("in anticipo", "early")}` : T("È sul beat", "On the beat"));
      $("verdict").className = c.off ? "" : "good";
      text("tc", `${tc(c.ticks)}${new Set(S.cuts.map((x) => x.track)).size > 1 ? `, V${c.track + 1}` : ""}`);
      show("why", !!hard, "block");
      text("why", hard ? `${T("Da spostare a mano", "Move it by hand")}: ${hard}.` : "");
      const free = c.off && !hard && !S.busy;
      text("move", c.off ? hard ? T("Non posso spostarlo io", "I can't move this one") : T("Sposta sul beat", "Move to the beat") : T("A posto", "All good"));
      $("move").className = free || c.off && !hard ? "btn main" : "btn main idle";
      const w = $("film").clientWidth, side = Math.min(12, Math.max(6, n + 2)), cells = side * 2 + 1, at = Math.max(-side, Math.min(side + 1, c.delta)), k = w / cells;
      if (!w) return;
      let h = rect(0, 0, w, 50, "#000000");
      for (let i = 0; i < cells; i++) {
        const x = i * k + 1, f2 = i - side;
        h += rect(x, 9, k - 2, 32, f2 < at ? "#565656" : "#a3a3a3") + rect(x + k / 2 - 3, 3, 4, 3, "#4a4a4a") + rect(x + k / 2 - 3, 44, 4, 3, "#4a4a4a");
        if (!f2) h += `<rect x="${(x + 1).toFixed(1)}" y="10" width="${(k - 4).toFixed(1)}" height="30" fill="none" stroke="#ffd43b" stroke-width="3"/>`;
      }
      h += rect((side + at) * k - 1.5, 0, 3, 50, "#ffffff");
      const label = (cls, x, t) => `<div class="lb ${cls}" style="left:${Math.round(Math.max(24, Math.min(w - 24, x)))}px">${t}</div>`;
      put("film", label("beat", (side + 0.5) * k, "beat") + svg(w, 50, h, "svg") + label("cut", (side + at) * k, T("taglio", "cut")));
    }
    const barWidth = (w, n) => Math.min(28, w / n);
    function paintBand() {
      const q = S.sum, l = mine(), w = $("bars").clientWidth, n = fixable().length, k = barWidth(w, l.length), gap = k > 6 ? 3 : k > 3 ? 1 : 0, good = !q.off;
      if (w) put("bars", svg(w, 34, l.map((c, i) => {
        const h = c.off ? 14 + Math.round(20 * Math.abs(c.delta) / q.worst) : 9;
        return rect(i * k, 34 - h, k - gap, h, c.id === S.sel ? "#ffffff" : good ? INK : c.off ? "#ffd43b" : "#565656");
      }).join("")));
      $("band").className = good ? "good" : "";
      const wobbly = S.info.drift > 0.03 ? T(" La canzone non ha un ritmo costante: controlla a orecchio.", " The song's tempo isn't steady: check by ear.") : "", shift2 = !!q.shift && !S.done;
      text("total", S.done || (good ? `${T("Tutto a tempo", "All in time")}: ${cutsOf(q.all)}.${wobbly}` : shift2 ? T(`Quasi tutti sono in ${q.shift > 0 ? "ritardo" : "anticipo"} di ${framesOf(Math.abs(q.shift))}: forse sono i beat fuori posto.`, `Almost all of them are ${framesOf(Math.abs(q.shift))} ${q.shift > 0 ? "late" : "early"}: the beats may be in the wrong place.`) : `${cutsOf(q.all)}, ${q.off} ${T("da spostare", "to move")}.${wobbly}`));
      show("fixAll", n > 0, "block");
      text("fixAll", n === q.off ? T("Spostali tutti", "Move them all") : T(`Spostane ${n}`, `Move ${n}`));
      show("gridMove", shift2, "block");
    }
    const put = (id, h) => {
      const el = $(id);
      if (el.__h !== h) {
        el.__h = h;
        el.innerHTML = h;
      }
    };
    let W = 0, drawn = "";
    const range = () => S.zoom || [0, Math.max(1, S.seq.end / TICKS)];
    function draw() {
      const g = grid(), w = $("lane").clientWidth;
      if (!g || !S.seq || !w) return;
      const cuts = mine(), key = JSON.stringify([w, S.seq, g, S.zoom, S.sel, open || S.div, cuts.map((c) => c.off), !!S.info.wave]);
      if (key === drawn) return;
      drawn = key;
      W = w;
      const tracks = S.seq.video.filter((t) => t.items.length).slice(0, 4).reverse(), lane = tracks.length > 1 ? 24 : 38, tops = new Map(tracks.map((t, i) => [t.index, 8 + i * (lane + 2)]));
      const song = 8 + tracks.length * (lane + 2) + 4, H = song + WAVE + 4;
      const [t0, t1] = range(), k = W / (t1 - t0), out = [], names = [], r = (n) => Math.round(n * 10) / 10;
      const shape = (color, bars) => {
        if (bars.length) out.push(`<path fill="${color}" d="${bars.map(([x, y, bw, h]) => `M${r(x)} ${r(y)}h${r(bw)}v${r(h)}h${r(-bw)}z`).join("")}"/>`);
      };
      const dots = (color, list, size) => {
        if (list.length) out.push(`<path fill="${color}" d="${list.map(([x, y]) => `M${r(x - size)} ${r(y)}a${size} ${size} 0 1 0 ${size * 2} 0a${size} ${size} 0 1 0 ${-size * 2} 0z`).join("")}"/>`);
      };
      const step2 = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600].find((n) => n * k >= 62) || 1200, ticks = [];
      for (let t = Math.ceil(t0 / step2) * step2; t < t1; t += step2) if ((t - t0) * k < W - 30) ticks.push(`<div class="tick" style="left:${Math.round((t - t0) * k) + 6}px">${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}</div>`);
      put("ruler", ticks.join(""));
      for (const tr of tracks) {
        const a = [], b = [], y = tops.get(tr.index);
        tr.items.forEach((it, j) => {
          const x = Math.max(0, (it.start / TICKS - t0) * k), e = Math.min(W, (it.end / TICKS - t0) * k);
          if (e <= x) return;
          (j % 2 ? a : b).push([x, y, Math.max(0.5, e - x - 1), lane]);
          if (e - x > 46) names.push(`<div class="cn" style="left:${Math.round(x) + 7}px;top:${20 + y + (lane - 16) / 2}px;width:${Math.round(e - x) - 14}px;height:16px;line-height:16px">${esc(it.name)}</div>`);
        });
        shape("#5a5a5a", a);
        shape("#474747", b);
      }
      const v = S.info.wave, wave = [], bass = [];
      if (v) for (const p of S.song.parts) for (let x = Math.max(0, Math.floor((p.start - t0) * k)); x < Math.min(W, (p.end - t0) * k); x++) {
        const s = t0 + x / k - p.start + p.in, i = Math.max(0, Math.floor(s * v.rate)), j = Math.max(i + 1, Math.floor((s + 1 / k) * v.rate));
        let m = 0, q = 0;
        for (let n = i; n < j && n < v.all.length; n++) {
          if (v.all[n] > m) m = v.all[n];
          if (v.bass[n] > q) q = v.bass[n];
        }
        const h = m * (WAVE - 4), l = Math.min(h, q * (WAVE - 4));
        if (h > 0.5) wave.push([x, song + (WAVE - h) / 2, 1, h]);
        if (l > 0.5) bass.push([x, song + (WAVE - l) / 2, 1, l]);
      }
      shape("#5f5325", wave);
      shape("#d9b634", bass);
      const beat = 60 / g.bpm * k, thin = [], strong = [], div = S.div === "half" && beat >= 18 ? "half" : (open || S.div !== "bar") && beat >= 9 ? "beat" : beat * 4 >= 9 ? "bar" : null;
      if (div) for (const l of lines(g, t0, t1, div)) (Math.abs(l.beat / 4 - Math.round(l.beat / 4)) < 1e-6 ? strong : thin).push([(l.t - t0) * k - 0.5, 0, 1, H]);
      const veil = (o, bars) => {
        if (bars.length) {
          shape("#ffffff", bars);
          out.push(out.pop().replace("<path", `<path fill-opacity="${o}"`));
        }
      };
      veil(0.13, thin);
      veil(0.32, strong);
      const at = (c) => (c.ticks / TICKS - t0) * k, seen2 = cuts.filter((c) => at(c) >= -1 && at(c) <= W + 1 && tops.has(c.track)), sel = cuts.find((c) => c.id === S.sel);
      const bad = seen2.filter((c) => c.off), mid = (c) => [at(c) - 0.5, tops.get(c.track)];
      shape("#ffd43b", bad.map((c) => [at(c) - 1.5, tops.get(c.track), 2, H - tops.get(c.track)]));
      if (sel) shape("#ffffff", [[at(sel) - 1.5, 0, 2, H]]);
      dots("#58d68d", seen2.filter((c) => !c.off).map(mid), 2.5);
      dots("#ffd43b", bad.map(mid), 4);
      if (sel && tops.has(sel.track)) dots("#ffffff", [mid(sel)], 4);
      $("strip").style.height = H + "px";
      $("strip").innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${out.join("")}</svg>`;
      put("names", names.join(""));
    }
    let open = false, before = null;
    function openOptions(on2) {
      if (on2 === open) return;
      open = on2;
      S.note = S.done = null;
      root.scrollTop = 0;
      $("bpmSlot").textContent = "";
      if (on2) {
        before = S.zoom;
        if (grid()) {
          const c = S.cuts.find((x) => x.id === S.sel);
          centre(c ? c.ticks / TICKS : (range()[0] + range()[1]) / 2, 360 / S.info.bpm);
        }
        const f2 = document.createElement("input");
        f2.type = "text";
        f2.id = "bpmField";
        f2.addEventListener("keydown", (e) => {
          if (e.key === "Enter") useBpm();
        });
        $("bpmSlot").appendChild(f2);
        fieldBpm = null;
      } else {
        S.zoom = before;
        for (const ms of [150, 600]) setTimeout(paint, ms);
      }
      paint();
    }
    let fieldBpm = null;
    function useBpm() {
      const v = parseFloat($("bpmField").value.replace(",", "."));
      if (!(v >= 30 && v <= 300)) {
        S.note = { title: T("BPM non validi", "That BPM isn't valid"), detail: T("Scrivi un numero tra 30 e 300.", "Type a number between 30 and 300."), kind: "bad" };
        return paint();
      }
      setInfo({ bpm: v });
    }
    function paint() {
      if (dead) return;
      const g = grid(), s = sentence(), w = root.clientWidth, low = root.clientHeight < 560, ok = !!g && !!S.seq, cut = ok && !open && S.progress === null && !!chosen();
      const size = low && w >= 640 ? "wide" : w < 460 ? "slim" : "";
      if (root.className !== size) root.className = size;
      const l = off(), i = l.findIndex((c) => c.id === S.sel), song = S.song ? base(S.song.path) : "In Time";
      text("where", !cut ? song : i >= 0 ? T(`Taglio ${i + 1} di ${l.length} fuori tempo`, `Cut ${i + 1} of ${l.length} off the beat`) : `${T("Taglio", "Cut")} ${mine().findIndex((c) => c.id === S.sel) + 1} ${T("di", "of")} ${S.sum.all}`);
      show("more", !open, "block");
      show("message", !!s || open);
      show("done", open, "block");
      if (s) {
        text("title", s.title);
        text("detail", s.detail || "");
        show("detail", !!s.detail, "block");
        if ($("title").className !== (s.kind || "")) $("title").className = s.kind || "";
      }
      paintWork();
      show("markRow", ok && !open && S.progress === null);
      text("onlyMarks", S.marks === "off" ? T("Metti solo i marker", "Only add the markers") : T("Togli i marker", "Remove the markers"));
      show("main", cut);
      show("band", cut, "block");
      show("options", open, "block");
      if (cut) {
        const h = Math.min(Math.round(($("frames").clientWidth - 4) / 2 * 9 / 16), low && w < 640 ? 120 : 400) + "px";
        for (const id of ["picOut", "picIn"]) if ($(id).style.height !== h) $(id).style.height = h;
        paintCut();
        paintBand();
      }
      if (!open) return;
      if (fieldBpm !== (g ? g.bpm : 0)) {
        fieldBpm = g ? g.bpm : 0;
        $("bpmField").value = g ? comma(g.bpm) : "";
      }
      show("view", ok, "block");
      show("halve", !!g, "block");
      show("double", !!g, "block");
      show("cardSong", S.songs.length > 1);
      show("cardShift", !!g);
      show("cardBpm", !!S.song);
      show("listen", !!S.song, "block");
      put("songs", S.songs.map((x, n) => `<div class="pick${x === S.song ? " on" : ""}" data-song="${n}">${esc(base(x.path))}</div>`).join(""));
      for (const id of ["panBack", "panFwd", "whole"]) show(id, !!S.zoom, "block");
      for (const [id, k] of [["marksOff", "off"], ["marksBar", "bar"], ["marksBeat", "beat"]]) pick(id, S.marks === k);
      for (const d of ["bar", "beat", "half"]) pick("div-" + d, S.div === d);
      for (const t of [0, 1, 2]) pick("tol-" + t, S.tol === t);
      for (const l2 of ["it", "en"]) pick("lang-" + l2, language() === l2);
      if (ok) draw();
    }
    function pick(id, on2) {
      const c = on2 ? "pick on" : "pick";
      if ($(id).className !== c) $(id).className = c;
    }
    function press(el, fn) {
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", "0");
      el.addEventListener("click", fn);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          fn();
        }
      });
    }
    const on = (id, fn) => press($(id), fn);
    const within = (id, fn) => $(id).addEventListener("click", (e) => {
      for (let el = e.target; el && el !== $(id); el = el.parentNode) if (el.getAttribute && fn((k) => el.getAttribute("data-" + k))) return;
    });
    on("fixAll", () => fix(fixable()));
    on("gridMove", () => setInfo({ first: S.info.first + S.sum.shift * S.seq.tpf / TICKS }));
    on("zoomIn", () => zoom(1 / 2.5));
    on("zoomOut", () => zoom(2.5));
    on("prev", () => step(-1));
    on("next", () => step(1));
    on("move", () => {
      const c = chosen();
      if (c && c.off && !S.hard.has(c.id)) fix([c]);
    });
    $("bars").addEventListener("click", (e) => {
      const l = mine(), b = $("bars").getBoundingClientRect(), c = l[Math.floor((e.clientX - b.left) / barWidth(b.width, l.length))];
      if (c) go(c);
    });
    const arrows = (e) => {
      const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (d && !open) {
        e.preventDefault();
        step(d);
      }
    };
    root.addEventListener("keydown", arrows);
    on("bpmOk", useBpm);
    on("halve", () => {
      setInfo({ bpm: S.info.bpm / 2 });
    });
    on("double", () => {
      setInfo({ bpm: S.info.bpm * 2 });
    });
    on("listen", () => {
      listen();
    });
    on("whole", () => {
      S.zoom = null;
      paint();
    });
    for (const [id, k] of [["marksOff", "off"], ["marksBar", "bar"], ["marksBeat", "beat"]]) on(id, () => placeMarks(k));
    on("onlyMarks", () => placeMarks(S.marks !== "off" ? "off" : store.get("intime.marks") || "beat"));
    for (const d of ["bar", "beat", "half"]) on("div-" + d, () => {
      S.div = d;
      S.note = S.done = null;
      store.set("intime.div", d);
      rejudge();
    });
    for (const t of [0, 1, 2]) on("tol-" + t, () => {
      S.tol = t;
      S.note = S.done = null;
      store.set("intime.tol", String(t));
      rejudge();
    });
    for (const l of ["it", "en"]) on("lang-" + l, () => {
      if (!S.busy && l !== language()) env.relaunch(l);
    });
    const shift = (id, by) => on(id, () => {
      if (grid()) setInfo({ first: S.info.first + by() });
    });
    shift("nudgeBack", () => -0.01);
    shift("nudgeFwd", () => 0.01);
    on("oneHere", async () => {
      if (!S.song || S.busy) return;
      let t;
      try {
        t = await host.playhead() / TICKS;
      } catch (e) {
        fail(e);
        return paint();
      }
      const p = S.song.parts.find((q) => t >= q.start && t < q.end);
      if (!p) {
        S.note = { title: T("Lì non c'è la canzone", "The song isn't there"), detail: T("Porta il playhead su un colpo della canzone e riprova.", "Put the playhead on one of the song's hits and try again."), kind: "bad" };
        return paint();
      }
      if (grid()) setInfo({ first: t - p.start + p.in });
    });
    within("songs", (d) => {
      const x = S.songs[d("song")];
      if (!x || S.busy) return false;
      S.note = null;
      pickSong(x);
      if (!grid()) listen();
      return true;
    });
    on("more", () => openOptions(true));
    on("done", () => openOptions(false));
    const pan = (dir) => {
      if (!S.zoom) return;
      const [a, b] = S.zoom, h = (b - a) / 2;
      centre((a + b) / 2 + dir * h, h);
      paint();
    };
    on("panBack", () => pan(-1));
    on("panFwd", () => pan(1));
    $("lane").addEventListener("click", (e) => {
      if (!S.seq || S.busy) return;
      const x = e.clientX - $("lane").getBoundingClientRect().left, [t0, t1] = range(), t = t0 + x / W * (t1 - t0);
      const near = mine().map((c) => [Math.abs((c.ticks / TICKS - t) * W / (t1 - t0)), c]).filter(([d]) => d < 7).sort((a, b) => a[0] - b[0] || b[1].off - a[1].off)[0];
      if (near) return void go(near[1]);
      job(() => host.seek(Math.round(t * TICKS / S.seq.tpf) * S.seq.tpf));
    });
    on("report", () => job(async () => {
      const q = S.seq, i = S.info || {};
      const t = [
        `In Time ${VERSION} (${host.name} ${host.version || ""})`,
        `pannello ${root.clientWidth}x${root.clientHeight} ${language()}`,
        q ? `sequenza ${(TICKS / q.tpf).toFixed(3)} fps, clip ${q.video.map((v) => v.items.length)}, lettura ${S.timing} ms` : "nessuna sequenza",
        `audio ${q ? q.audio.flatMap((a) => a.items).slice(0, 12).map((i2) => `${i2.path ? i2.path.split(".").pop() : "senza file"} x${i2.speed}`).join(", ") : ""}`,
        `canzone ${S.song ? S.song.path.split(".").pop() + " " + JSON.stringify(S.song.parts) : "no"}`,
        `bpm ${i.bpm} first ${i.first} deriva ${i.drift}`,
        `tagli ${S.cuts.length}, fuori ${off().map((c) => `${c.frame}:${c.delta}`).slice(0, 40).join(" ")}`,
        "errori:",
        host.trouble || "",
        ...S.errors
      ].join("\n");
      await (env.copy ? env.copy(t) : navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : navigator.clipboard.setContent({ "text/plain": t }));
      S.note = { title: T("Rapporto copiato", "Report copied"), detail: T("Incollalo in un messaggio.", "Paste it into a message.") };
    }));
    let update = null, installing = false;
    const release = `${T("Versione", "Version")} ${VERSION}`;
    text("version", release);
    async function look(asked) {
      try {
        update = await checkUpdate(VERSION, env.feed);
        if (asked) text("version", update ? release : `${release}${T(", è l'ultima", ", the latest")}`);
      } catch (e) {
        S.errors.push(`update: ${e.message}`);
        if (asked) text("version", T("Controllo non riuscito", "The check didn't work"));
      }
      if (dead) return;
      show("update", !!update);
      if (update) text("updateText", T(`È uscita la versione ${update.version}.`, `Version ${update.version} is out.`));
    }
    on("check", () => look(true));
    on("updateGo", async () => {
      if (!update || installing || S.busy) return;
      if ((update.shell || 1) > env.shell) {
        if (env.openUrl) await env.openUrl(update.download);
        return;
      }
      installing = true;
      text("updateText", T("Scarico l'aggiornamento…", "Downloading the update…"));
      try {
        await env.install(update.version, await downloadUpdate(update, env.feed), VERSION);
      } catch (e) {
        S.errors.push(`update: ${e.stack || e}`);
        if (!dead) text("updateText", e.message);
      }
      installing = false;
    });
    let stale = true, last = 0, reading = false;
    async function read() {
      if (dead || reading || S.busy || !visible()) return;
      reading = true;
      try {
        while (stale && !dead && !S.busy) {
          await wait(Math.max(0, last + Math.max(QUIET, S.timing * 10) - Date.now()));
          if (dead || S.busy) break;
          stale = false;
          const a = Date.now(), q = await host.snapshot();
          last = Date.now();
          S.timing = last - a;
          if (dead) return;
          if (S.busy) {
            stale = true;
            break;
          }
          if (JSON.stringify(q) !== S.sig) {
            await setSeq(q);
            paint();
          }
          if (S.song && !grid() && !S.tried.has(S.song.path)) await listen();
        }
      } catch (e) {
        fail(e);
        paint();
      }
      reading = false;
    }
    const changed = () => {
      stale = true;
      read();
    };
    const unwatch = host.watch(changed);
    root.addEventListener("pointerenter", changed);
    let seen = "";
    const timer = setInterval(() => {
      if (!visible()) return;
      if (stale) read();
      const now = `${root.clientWidth} ${root.clientHeight} ${$("frames").clientWidth} ${$("film").clientWidth} ${$("bars").clientWidth}`;
      if (now !== seen) {
        seen = now;
        paint();
      }
      pics.forEach((p) => p.refit());
    }, 500);
    if (env.page) openOptions(true);
    paint();
    look(false);
    if (env.updatedFrom && env.seenUpdate) env.seenUpdate();
    return { S, stop() {
      dead = true;
      clearInterval(timer);
      pics.forEach((p) => p.stop());
      unwatch();
      root.removeEventListener("keydown", arrows);
      root.removeEventListener("pointerenter", changed);
      style.remove();
      root.innerHTML = "";
    } };
  }

  // cep/host.jsx
  var host_default = `// The half that runs inside Premiere for versions before 25.6 (CEP). ExtendScript is a 1999 JavaScript:
// no JSON, no array helpers, and chained ternaries are read wrongly. Ticks travel as strings.
var InTime = (function () {
  var TAG = "intime", self = { english: false };
  function T(it, en) { return self.english ? en : it; }

  function quote(s) {
    var out = "", i, c, h;
    s = String(s);
    for (i = 0; i < s.length; i++) {
      c = s.charCodeAt(i);
      if (c === 34 || c === 92) out += "\\\\" + s.charAt(i);
      else if (c < 32 || c > 126) { h = c.toString(16); while (h.length < 4) h = "0" + h; out += "\\\\u" + h; }
      else out += s.charAt(i);
    }
    return '"' + out + '"';
  }
  function write(v) {
    var out = [], i, k;
    if (v === null || v === undefined) return "null";
    if (typeof v === "number") return isFinite(v) ? String(v) : "null";
    if (typeof v === "boolean") return v ? "true" : "false";
    if (v instanceof Array) { for (i = 0; i < v.length; i++) out.push(write(v[i])); return "[" + out.join(",") + "]"; }
    if (typeof v === "object") { for (k in v) if (v.hasOwnProperty(k)) out.push(quote(k) + ":" + write(v[k])); return "{" + out.join(",") + "}"; }
    return quote(v);
  }

  function sequence() {
    var s = app.project ? app.project.activeSequence : null;
    if (!s) throw new Error(T("Apri una sequenza in Premiere.", "Open a sequence in Premiere."));
    return s;
  }
  function same(id) {
    var s = sequence();
    if (String(s.sequenceID) !== id) throw new Error(T("La sequenza aperta \\u00e8 cambiata: riprova.", "Another sequence is open now: try again."));
    return s;
  }
  function num(t) { return Number(t.ticks); }
  function time(ticks) { var t = new Time(); t.ticks = String(ticks); return t; }

  function readTrack(track, media) {
    var spans = [], items = [], i, c, p, id, m, speed;
    try { for (i = 0; i < track.transitions.numItems; i++) spans.push([String(track.transitions[i].start.ticks), String(track.transitions[i].end.ticks)]); } catch (e1) { /* not on this track */ }
    for (i = 0; i < track.clips.numItems; i++) {
      c = track.clips[i]; p = null; m = { path: "", end: null }; id = "";
      try { p = c.projectItem; } catch (e2) { /* made on the timeline */ }
      if (p) {
        id = String(p.nodeId);
        if (!media[id]) {
          try { m.path = String(p.getMediaPath() || ""); } catch (e3) { /* titles, nested sequences */ }
          try { m.end = String(p.getOutPoint().ticks); } catch (e4) { /* unknown */ }
          media[id] = m;
        }
        m = media[id];
      }
      speed = 1;
      try { speed = Number(c.getSpeed()); if (!isFinite(speed) || speed === 0 || Math.abs(speed - 1) < 0.0001) speed = 1; if (c.isSpeedReversed() == 1) speed = -speed; } catch (e5) { /* no speed */ }
      items.push({ start: String(c.start.ticks), end: String(c.end.ticks), "in": String(c.inPoint.ticks), speed: speed, name: String(c.name), mediaId: id, path: m.path, mediaEnd: m.end });
    }
    return { items: items, spans: spans };
  }

  // Little enough to be asked every few seconds: has anything been added, removed or opened?
  function pulse() {
    var s = app.project ? app.project.activeSequence : null, out, i;
    if (!s) return "";
    out = [s.sequenceID, s.end];
    for (i = 0; i < s.videoTracks.numTracks; i++) out.push("v" + s.videoTracks[i].clips.numItems);
    for (i = 0; i < s.audioTracks.numTracks; i++) out.push("a" + s.audioTracks[i].clips.numItems);
    return out.join(" ");
  }

  function snapshot() {
    var s = app.project ? app.project.activeSequence : null, video = [], audio = [], media = {}, i, format = 0, zero = "0";
    if (!s) return null;
    for (i = 0; i < s.videoTracks.numTracks; i++) video.push(readTrack(s.videoTracks[i], media));
    for (i = 0; i < s.audioTracks.numTracks; i++) audio.push(readTrack(s.audioTracks[i], media));
    try { format = Number(s.videoDisplayFormat); } catch (e1) { /* shown as non-drop */ }
    try { zero = String(s.zeroPoint); } catch (e2) { /* counted from zero */ }
    return { id: String(s.sequenceID), name: String(s.name), tpf: String(s.timebase), end: String(s.end), zero: zero, format: format, video: video, audio: audio };
  }

  // Which of a clip's edges move together depends on the version of Premiere, and Adobe doesn't say.
  // So: set, look at what happened, correct. True only if the clip ended up exactly as asked.
  function place(clip, want, tpf) {
    var round, near = function (a, b, frames) { return Math.abs(a - Number(b)) < tpf * frames; };
    for (round = 0; round < 4; round++) {
      if (!near(num(clip.start), want.start, 0.5)) clip.start = time(want.start);
      if (!want.still && !near(num(clip.inPoint), want["in"], 0.01)) clip.inPoint = time(want["in"]);
      if (!near(num(clip.end), want.end, 0.5)) clip.end = time(want.end);
      if (near(num(clip.start), want.start, 0.5) && near(num(clip.end), want.end, 0.5) && (want.still || near(num(clip.inPoint), want["in"], 0.75))) return true;
    }
    return false;
  }
  function find(track, was, tpf) {
    var i, c;
    for (i = 0; i < track.clips.numItems; i++) {
      c = track.clips[i];
      if (Math.abs(num(c.start) - Number(was.start)) < tpf / 2 && Math.abs(num(c.end) - Number(was.end)) < tpf / 2 && (was.still || Math.abs(num(c.inPoint) - Number(was["in"])) < tpf * 0.76)) return c;
    }
    throw new Error(T("La sequenza \\u00e8 cambiata nel frattempo: riprova.", "The sequence has changed in the meantime: try again."));
  }

  // One cut. steps: one or two clips, the one that shrinks first: [{ was, want }].
  // If anything is not as asked, both clips are put back, in the opposite order.
  function cut(id, index, steps) {
    var s = same(id), track = s.videoTracks[index], tpf = Number(s.timebase), clips = [], i, ok = true, back = true, got = "", why = "";
    try { if (track.isLocked()) throw "locked"; } catch (e1) { if (e1 === "locked") throw new Error(T("La traccia V" + (index + 1) + " \\u00e8 bloccata: sbloccala e riprova.", "Track V" + (index + 1) + " is locked: unlock it and try again.")); }
    for (i = 0; i < steps.length; i++) clips.push(find(track, steps[i].was, tpf));
    for (i = 0; i < steps.length && ok; i++) {
      try { ok = place(clips[i], steps[i].want, tpf); } catch (e2) { ok = false; why = String(e2); }
      if (!ok) try { got = write(steps[i]) + " -> " + [clips[i].start.ticks, clips[i].end.ticks, clips[i].inPoint.ticks].join(" ") + " " + why; } catch (e3) { got = why; }
    }
    if (ok) return { ok: true };
    for (i = steps.length - 1; i >= 0; i--) try { if (!place(clips[i], steps[i].was, tpf)) back = false; } catch (e4) { back = false; }
    return { ok: false, back: back, got: got };
  }

  function ours(s) {
    var out = [], m = s.markers.getFirstMarker(), n = Number(s.markers.numMarkers);
    while (m && n-- > 0) { if (String(m.comments) === TAG) out.push(m); m = s.markers.getNextMarker(m); }
    return out;
  }
  function clearMarkers(id) {
    var s = same(id), l = ours(s), i;
    for (i = 0; i < l.length; i++) s.markers.deleteMarker(l[i]);
    return l.length;
  }
  function addMarkers(id, list) {
    var s = same(id), i, m, before = Number(s.markers.numMarkers);
    for (i = 0; i < list.length; i++) {
      m = s.markers.createMarker(list[i].at);
      if (!m) throw new Error(T("Premiere non ha creato il marker a " + list[i].at + " secondi.", "Premiere didn't create the marker at " + list[i].at + " seconds."));
      m.name = list[i].name; m.comments = TAG;
      try { m.setColorByIndex(list[i].color); } catch (e1) { try { m.setColorByIndex(list[i].color, i); } catch (e2) { /* stays green */ } }
    }
    return Number(s.markers.numMarkers) - before;
  }

  var api = {
    snapshot: snapshot, pulse: pulse, cut: cut, clearMarkers: clearMarkers, addMarkers: addMarkers,
    markerCount: function (id) { return ours(same(id)).length; },
    seek: function (id, ticks) { same(id).setPlayerPosition(ticks); return true; },
    playhead: function (id) { return String(same(id).getPlayerPosition().ticks); },
    version: function () { return String(app.version); }
  };
  self.call = function (name, args) {
    try { return write({ value: api[name].apply(null, args) }); }
    catch (e) { return write({ error: String((e && e.message) || e), line: (e && e.line) || 0 }); }
  };
  return self;
})();
`;

  // src/cep-app.js
  async function decode(buffer) {
    const c = new OfflineAudioContext(1, 1, 44100), a = await c.decodeAudioData(buffer), n = a.numberOfChannels, k = 2;
    const all = Array.from({ length: n }, (_, i) => a.getChannelData(i)), samples = new Float32Array(Math.floor(a.length / k));
    for (let i = 0; i < samples.length; i++) {
      let v = 0;
      for (const d of all) v += d[i * k] + d[i * k + 1];
      samples[i] = v / (n * k);
    }
    return { sr: a.sampleRate / k, samples, duration: a.duration };
  }
  function copy(text2) {
    const t = document.createElement("textarea");
    t.value = text2;
    document.body.appendChild(t);
    t.select();
    const ok = document.execCommand("copy");
    t.remove();
    if (!ok) throw new Error(T("Non riesco a copiare: manda uno screenshot.", "I can't copy it: send a screenshot."));
  }
  window.__intime = {
    version: VERSION,
    start(env) {
      const host = cepHost(env.evaluate, env.readFile, decode);
      host.version = env.hostVersion;
      env.evaluate(`${host_default}
$.global.InTime = InTime; "ok";`, (r) => {
        if (r !== "ok") host.trouble = `host.jsx: ${r}`;
      });
      let locale = "";
      try {
        locale = JSON.parse(window.__adobe_cep__.getHostEnvironment()).appUILocale;
      } catch (e) {
      }
      const onLanguage = (l) => env.evaluate(`$.global.InTime.english = ${l === "en"}; "ok";`, () => {
      });
      return startUi(host, { ...env, locale, onLanguage, copy, feed: `${FEED}cep/` });
    }
  };
})();
