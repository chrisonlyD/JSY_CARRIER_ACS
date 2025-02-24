//  $(window).load(function(){$(".loading").fadeOut()})

//  $(function () {
//     echarts_1();
//     echarts_2();
//     echarts_3();
//     echarts_4();
//     echarts_5();
//     echarts_6();
//     echarts_7();
//     echarts_8();
//     echarts_9();
//     echarts_15();

import * as echarts from "echarts";//建议按需导入，不会占用项目太多资源
// Vue.prototype.$echarts = echarts//构造全局实例

import { registerMap } from '@/assets/com_js/chinaMap'

export function echarts_1() {
    // 基于准备好的dom，初始化echarts实例
    var myChart = echarts.init(document.getElementById('echart1'));
    var data = [{
        title: '**省'
    },
    ['本周'],
    [{
        name: '文本1',
        max: 150
    }, {
        name: '文本2',
        max: 150
    }, {
        name: '文本3',
        max: 150
    }, {
        name: '文本4',
        max: 150
    }, {
        name: '文本5',
        max: 150
    }],
    [43, 100, 28, 3, 150],
    ]
    let option = {

        color: ['#9DD060', '#35C96E', '#4DCEF8'],

        tooltip: {},

        radar: {
            center: ['50%', '50%'],
            radius: ["25%", "70%"],

            name: {
                textStyle: {
                    color: '#72ACD1'
                }
            },

            splitLine: {

                lineStyle: {

                    color: 'rgba(255,255,255,.0',

                    width: 2

                }

            },
            axisLine: {
                lineStyle: {
                    color: 'rgba(255,255,255,0.2)',
                    width: 1,
                    type: 'dotted'

                },

            },
            splitArea: {
                areaStyle: {
                    color: ['rgba(255,255,255,.1)', 'rgba(255,255,255,0)']
                }
            },
            indicator: data[2]
        },
        series: [{
            name: '',
            type: 'radar',
            data: [{
                areaStyle: {
                    normal: {
                        opacity: 0.3,
                    }
                },
                value: data[3],
                name: data[1][0]
            },
            {
                areaStyle: {
                    normal: {
                        opacity: 0.3,
                    }
                },
                value: data[4],
                name: data[1][1]
            },
            {
                areaStyle: {
                    normal: {
                        opacity: 0.3,
                    }
                },
                value: data[5],
                name: data[1][2]
            }
            ]
        }]
    };
    // 使用刚指定的配置项和数据显示图表。
    myChart.setOption(option);
    window.addEventListener("resize", function () {
        myChart.resize();
    });
}
//丢失率
export function echarts_2(c) {
    let yanse = ['#FFBF00', '#248ff7', '#62c98d', '#37A2FF', '#2f89cf'];
    let years = [];
    let dataArray = [];
    for (let i = 0; i < c.length; i++) {
        let year = c[i].yearTj;
        if (years == []) {
            years.push(year)
        } else if (years.indexOf(year) == -1) {
            years.push(year)
        }
    }

    for (let y = 0; y < years.length; y++) {
        var o = new Object();
        o.name = years[y];
        o.type = 'line';
        o.smooth = true;
        let purNums = [];
        for (let w = 0; w < c.length; w++) {
            if (c[w].yearTj == years[y]) {
                purNums.push(parseInt(c[w].purNum));
            }
        }
        o.data = purNums;
        o.itemStyle = {
            normal: {
                color: yanse[y],
                opacity: 1,
                barBorderRadius: 5
            }
        };
        dataArray.push(o)
    }

    // 基于准备好的dom，初始化echarts实例
    var myChart = echarts.init(document.getElementById('echart2'));
    let option = {
        //  backgroundColor: '#00265f',
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'shadow'
            }
        },
        legend: {
            data: years,
            top: '5%',
            textStyle: {
                color: "#fff",
                fontSize: '12',

            },

            itemGap: 35
        },
        grid: {
            left: '0%',
            top: '40px',
            right: '0%',
            bottom: '0',
            containLabel: true
        },
        xAxis: [{
            type: 'category',
            data: ['23/12', '24/1', '24/2', '24/3', '24/4', '24/5', '24/6', '24/7', '24/8', '24/9', '24/10', '24/11', '24/12'],
            axisLine: {
                show: true,
                lineStyle: {
                    color: "rgba(255,255,255,.1)",
                    width: 1,
                    type: "solid"
                },
            },
            axisTick: {
                show: false,
            },
            axisLabel: {
                interval: 0,
                // rotate:50,
                show: true,
                splitNumber: 5,
                textStyle: {
                    color: "rgba(255,255,255,.6)",
                    fontSize: '12',
                },
            },
        }],
        yAxis: [{
            type: 'value',
            axisLabel: {
                //    formatter: '{value} 个',
                formatter: '{value} %',
                show: true,
                textStyle: {
                    color: "rgba(255,255,255,.6)",
                    fontSize: '12',
                },
            },
            axisTick: {
                show: false,
            },
            axisLine: {
                show: true,
                lineStyle: {
                    color: "rgba(255,255,255,.1	)",
                    width: 1,
                    type: "solid"
                },
            },
            splitLine: {
                lineStyle: {
                    color: "rgba(255,255,255,.1)",
                }
            }
        }],
        series: [
            {
                data: [0.12, 0.1, 0.1, 0.13, 0.1, 0.1, 0.109, 0.12, 0.105, 0.09, 0.085, 0.09, 0.09],
                type: 'line'
            }
        ]
    };

    // 使用刚指定的配置项和数据显示图表。
    myChart.setOption(option);
    window.addEventListener("resize", function () {
        myChart.resize();
    });
}
//月度不良率
export function echarts_3(c) {
    let yanse = ['#FFBF00', '#248ff7', '#62c98d', '#37A2FF', '#2f89cf'];
    let years = [];
    let dataArray = [];
    for (let i = 0; i < c.length; i++) {
        let year = c[i].yearTj;
        if (years == []) {
            years.push(year)
        } else if (years.indexOf(year) == -1) {
            years.push(year)
        }
    }

    for (let y = 0; y < years.length; y++) {
        var o = new Object();
        o.name = years[y];
        o.type = 'line';
        o.smooth = true;
        let purNums = [];
        for (let w = 0; w < c.length; w++) {
            if (c[w].yearTj == years[y]) {
                purNums.push(parseInt(c[w].saleNum));
            }
        }
        o.data = purNums;
        o.itemStyle = {
            normal: {
                color: yanse[y],
                opacity: 1,
                barBorderRadius: 5
            }
        };
        dataArray.push(o)
    }

    // 基于准备好的dom，初始化echarts实例
    var myChart = echarts.init(document.getElementById('echart3'));
    let option = {
        //  backgroundColor: '#00265f',
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'shadow'
            }
        },
        legend: {
            data: years,
            top: '5%',
            textStyle: {
                color: "#fff",
                fontSize: '12',

            },
            itemGap: 35
        },
        grid: {
            left: '0%',
            top: '40px',
            right: '0%',
            bottom: '0',
            containLabel: true
        },
        xAxis: [{
            type: 'category',
            data: ['23/4', '23/5', '23/6', '23/7', '23/8', '23/9', '23/10', '23/11', '23/12', '24/1', '24/2', '24/3', '24/4', '24/5'],
            axisLine: {
                show: true,
                lineStyle: {
                    color: "rgba(255,255,255,.1)",
                    width: 1,
                    type: "solid"
                },
            },
            axisTick: {
                show: false,
            },
            axisLabel: {
                interval: 0,
                // rotate:50,
                show: true,
                splitNumber: 15,
                textStyle: {
                    color: "rgba(255,255,255,.6)",
                    fontSize: '12',
                },
            },
        }],
        yAxis: [{
            type: 'value',
            axisLabel: {
                // formatter: '{value} 个',
                formatter: '{value} %',
                show: true,
                textStyle: {
                    color: "rgba(255,255,255,.6)",
                    fontSize: '12',
                },
            },
            axisTick: {
                show: false,
            },
            axisLine: {
                show: true,
                lineStyle: {
                    color: "rgba(255,255,255,.1	)",
                    width: 1,
                    type: "solid"
                },
            },
            splitLine: {
                lineStyle: {
                    color: "rgba(255,255,255,.1)",
                }
            }
        }],
        series: [
            {
                data: [140, 150, 165, 130, 175, 200, 180, 210, 190, 205, 200, 203, 204],
                type: 'line'
            }
        ]
    };

    // 使用刚指定的配置项和数据显示图表。
    myChart.setOption(option);
    window.addEventListener("resize", function () {
        myChart.resize();
    });
}

export function echarts_4() {
    // 基于准备好的dom，初始化echarts实例
    var myChart = echarts.init(document.getElementById('echart4'));
    var data = [78, 60, 60, 70, 69, 60, 70, 69]
    var titlename = ['文本1', '文本2', '文本3', '文本4', '文本5', '文本6', '文本7', '文本8'];
    var valdata = [683, 234, 234, 523, 345, 234, 523, 345]

    let option = {

        grid: {
            left: '10',
            top: '20',
            right: '30',
            bottom: '-25',
            containLabel: true
        },
        xAxis: {
            show: false
        },
        yAxis: [{
            show: true,
            data: titlename,
            inverse: true,
            axisLine: {
                show: false
            },

            splitLine: {
                show: false
            },
            axisTick: {
                show: false
            },
            axisLabel: {
                textStyle: {
                    color: "rgba(255,255,255,.6)",
                },
                formatter: function (value, index) {
                    return [
                        '{title|' + value + '} '
                    ].join('\n')
                },
                rich: {}
            },

        }, {
            show: true,
            inverse: true,
            data: valdata,
            axisLabel: {
                textStyle: {
                    color: 'rgba(255,255,255,.5)'
                }
            },
            axisLine: {
                show: false
            },
            splitLine: {
                show: false
            },
            axisTick: {
                show: false
            },

        }],
        series: [{
            name: '条',
            type: 'bar',
            yAxisIndex: 0,
            data: data,
            barWidth: '40%',
            itemStyle: {
                normal: {
                    barBorderRadius: 30,
                    color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [{
                        offset: 0,
                        color: '#248ff7'
                    }, {
                        offset: 1,
                        color: '#3893e5'
                    }]),
                }
            },
            label: {
                normal: {
                    show: false,
                }
            },
        }, {
            name: '框',
            type: 'bar',
            yAxisIndex: 1,
            barGap: '-100%',
            data: [100, 100, 100, 100, 100, 100, 100, 100],
            barWidth: '40%',
            itemStyle: {
                normal: {
                    color: 'none',
                    borderColor: 'rgba(255,255,255,.1)',
                    borderWidth: 1,
                    barBorderRadius: 15,
                }
            }
        }]
    };
    // 使用刚指定的配置项和数据显示图表。
    myChart.setOption(option);
    window.addEventListener("resize", function () {
        myChart.resize();
    });
}

export function echarts_5() {
    var myChart = echarts.init(document.getElementById('echart5'));
    let inputValue = 80
    let option = {
        title: {
            subtext: '文本1',
            left: 'center',
            bottom: 15,
            subtextStyle: {
                color: 'rgba(255,255,255,.6)',
                fontSize: 12
            }
        },

        series: [
            {
                name: '',
                type: 'gauge',
                radius: '90%',
                startAngle: 200,
                endAngle: -20,
                data: [{ value: inputValue, name: '' }],
                axisLine: {
                    lineStyle: {
                        width: 10,
                        color: [
                            [
                                0.8, new echarts.graphic.LinearGradient(//0.8值为颜色显示百分比80%
                                    0, 0, 1, 0, [{
                                        offset: 0,
                                        color: '#ae3df6'
                                    },
                                    {
                                        offset: 1,
                                        color: '#53bef9'
                                    }
                                ]
                                )
                            ],
                            [
                                1, '#1c4e85'
                            ]
                        ]
                    }
                },
                pointer: {
                    show: false,         //不显示指针
                    length: "70%",
                    width: 3,
                },
                axisLabel: {
                    show: false
                },
                axisTick: {
                    show: false
                },
                splitLine: {
                    show: false
                },
                // detail: {formatter: '{value}'},
                detail: {
                    formatter: '{value}',
                    offsetCenter: [0, 1],
                    color: '#fff',
                    fontSize: 16,
                }
            },


        ]

    }
    myChart.setOption(option);
    window.addEventListener("resize", function () {
        myChart.resize();
    });
}


export function echarts_6() {
    var myChart = echarts.init(document.getElementById('echart6'));
    let inputValue = 2
    let option = {
        title: {
            subtext: '文本2',
            left: 'center',
            bottom: 15,
            subtextStyle: {
                color: 'rgba(255,255,255,.6)',
                fontSize: 12
            }
        },

        series: [
            {
                name: '',
                type: 'gauge',
                radius: '90%',
                startAngle: 200,
                endAngle: -20,
                data: [{ value: inputValue, name: '' }],
                axisLine: {
                    lineStyle: {
                        width: 10,
                        color: [
                            [
                                0.7, new echarts.graphic.LinearGradient(//0.8值为颜色显示百分比%
                                    0, 0, 1, 0, [{
                                        offset: 0,
                                        color: '#1db0d2'
                                    },
                                    {
                                        offset: 1,
                                        color: '#44ceef'
                                    }
                                ]
                                )
                            ],
                            [
                                1, '#1c4e85'
                            ]
                        ]
                    }
                },
                pointer: {
                    show: false,         //不显示指针
                    length: "70%",
                    width: 3,
                },
                axisLabel: {
                    show: false
                },
                axisTick: {
                    show: false
                },
                splitLine: {
                    show: false
                },
                // detail: {formatter: '{value}'},
                detail: {
                    formatter: '{value}',
                    offsetCenter: [0, 1],
                    color: '#fff',
                    fontSize: 16,
                }
            },


        ]

    }
    myChart.setOption(option);
    window.addEventListener("resize", function () {
        myChart.resize();
    });
}


export function echarts_7() {
    var myChart = echarts.init(document.getElementById('echart7'));
    let inputValue = 10
    let option = {
        title: {
            subtext: '文本3',
            left: 'center',
            bottom: 15,
            subtextStyle: {
                color: 'rgba(255,255,255,.6)',
                fontSize: 12
            }
        },

        series: [
            {
                name: '',
                type: 'gauge',
                radius: '90%',
                startAngle: 200,
                endAngle: -20,
                data: [{ value: inputValue, name: '' }],
                axisLine: {
                    lineStyle: {
                        width: 10,
                        color: [
                            [
                                0.2, new echarts.graphic.LinearGradient(//0.8值为颜色显示百分比80%
                                    0, 0, 1, 0, [{
                                        offset: 0,
                                        color: '#1ea899'
                                    },
                                    {
                                        offset: 1,
                                        color: '#29c582'
                                    }
                                ]
                                )
                            ],
                            [
                                1, '#1c4e85'
                            ]
                        ]
                    }
                },
                pointer: {
                    show: false,         //不显示指针
                    length: "70%",
                    width: 3,
                },
                axisLabel: {
                    show: false
                },
                axisTick: {
                    show: false
                },
                splitLine: {
                    show: false
                },
                // detail: {formatter: '{value}'},
                detail: {
                    formatter: '{value}',
                    offsetCenter: [0, 1],
                    color: '#fff',
                    fontSize: 16,
                }
            },


        ]

    }
    myChart.setOption(option);
    window.addEventListener("resize", function () {
        myChart.resize();
    });
}


export function echarts_8() {
    var myChart = echarts.init(document.getElementById('echart8'));
    let inputValue = 2.5
    let option = {
        title: {
            subtext: '文本4',
            left: 'center',
            bottom: 15,
            subtextStyle: {
                color: 'rgba(255,255,255,.6)',
                fontSize: 12
            }
        },

        series: [
            {
                name: '',
                type: 'gauge',
                radius: '90%',
                startAngle: 200,
                endAngle: -20,
                data: [{ value: inputValue, name: '' }],
                axisLine: {
                    lineStyle: {
                        width: 10,
                        color: [
                            [
                                0.4, new echarts.graphic.LinearGradient(//0.8值为颜色显示百分比80%
                                    0, 0, 1, 0, [{
                                        offset: 0,
                                        color: '#e6658f'
                                    },
                                    {
                                        offset: 1,
                                        color: '#f8a58b'
                                    }
                                ]
                                )
                            ],
                            [
                                1, '#1c4e85'
                            ]
                        ]
                    }
                },
                pointer: {
                    show: false,         //不显示指针
                    length: "70%",
                    width: 3,
                },
                axisLabel: {
                    show: false
                },
                axisTick: {
                    show: false
                },
                splitLine: {
                    show: false
                },
                // detail: {formatter: '{value}'},
                detail: {
                    formatter: '{value}',
                    offsetCenter: [0, 1],
                    color: '#fff',
                    fontSize: 16,
                }
            },


        ]

    }
    myChart.setOption(option);
    window.addEventListener("resize", function () {
        myChart.resize();
    });
}

//月度不良率
export function echarts_9(c) {
    let yanse = ['#FFBF00', '#248ff7', '#62c98d', '#37A2FF', '#2f89cf'];
    let years = [];
    let dataArray = [];
    for (let i = 0; i < c.length; i++) {
        let year = c[i].yearTj;
        if (years == []) {
            years.push(year)
        } else if (years.indexOf(year) == -1) {
            years.push(year)
        }
    }

    for (let y = 0; y < years.length; y++) {
        var o = new Object();
        o.name = years[y];
        o.type = 'bar';
        o.barWidth = '25%';
        let purNums = [];
        for (let w = 0; w < c.length; w++) {
            if (c[w].yearTj == years[y]) {
                purNums.push(parseInt(c[w].blpNum));
            }
        }
        o.data = purNums;
        o.itemStyle = {
            normal: {
                color: yanse[y],
                barBorderRadius: 11,


            },
        };
        dataArray.push(o)

    }
    var myChart = echarts.init(document.getElementById('echart9'));
    let option = {
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' },
            formatter: '{b}走势',
        },
        legend: {
            x: 'center',
            y: '10',
            icon: 'circle',
            itemGap: 8,
            textStyle: { color: 'rgba(255,255,255,1)' },
            itemWidth: 10,
            itemHeight: 10,
        },
        grid: {
            left: '0',
            top: '40',
            right: '15',
            bottom: '0',
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: ['23/12', '24/1', '24/2', '24/3', '24/4', '24/5', '24/6', '24/7', '24/8', '24/9', '24/10', '24/11', '24/12'],
            axisLine: { show: false },

            axisLabel: {
                textStyle: {
                    color: 'rgba(255,255,255,.5)',

                }
            },
        },

        yAxis: {
            type: 'value',
            splitNumber: 4,
            axisLine:
            {
                show: false
            },

            axisTick: { show: false },
            splitLine: {
                show: true,
                lineStyle: {
                    color: 'rgba(255,255,255,0.05)'
                }
            },

            axisLabel: {
                formatter: '{value} %',
                show: true,
                textStyle: {
                    color: "rgba(255,255,255,.6)",
                    fontSize: '12',
                },
            },
        },
        series: [
            {
                data: [0.1, 0.15, 0.2, 0.15, 0.2, 0.18, 0.14, 0.15, 0.15, 0.14, 0.12, 0.13, 0.14],
                type: 'line'
            }
        ]
    };
    myChart.setOption(option);
    window.addEventListener("resize", function () {
        myChart.resize();
    });
}



export function echarts_15() {
    var myChart = echarts.init(document.getElementById('map'));

    registerMap();

    var data = [
        { name: '衢州', value: 177 },
        { name: '广州', value: 277 },
        { name: '廊坊', value: 193 },
        { name: '菏泽', value: 194 },
        { name: '合肥', value: 229 },
        { name: '武汉', value: 273 },
        { name: '大庆', value: 279 },
        { name: '北京', value: 379 },
        { name: '重庆', value: 120 }
    ];
    var geoCoordMap = {
        '海门': [121.15, 31.89],
        '鄂尔多斯': [109.781327, 39.608266],
        '招远': [120.38, 37.35],
        '舟山': [122.207216, 29.985295],
        '齐齐哈尔': [123.97, 47.33],
        '盐城': [120.13, 33.38],
        '赤峰': [118.87, 42.28],
        '青岛': [120.33, 36.07],
        '乳山': [121.52, 36.89],
        '金昌': [102.188043, 38.520089],
        '泉州': [118.58, 24.93],
        '莱西': [120.53, 36.86],
        '日照': [119.46, 35.42],
        '胶南': [119.97, 35.88],
        '南通': [121.05, 32.08],
        '拉萨': [91.11, 29.97],
        '云浮': [112.02, 22.93],
        '梅州': [116.1, 24.55],
        '文登': [122.05, 37.2],
        '上海': [121.48, 31.22],
        '攀枝花': [101.718637, 26.582347],
        '威海': [122.1, 37.5],
        '承德': [117.93, 40.97],
        '厦门': [118.1, 24.46],
        '汕尾': [115.375279, 22.786211],
        '潮州': [116.63, 23.68],
        '丹东': [124.37, 40.13],
        '太仓': [121.1, 31.45],
        '曲靖': [103.79, 25.51],
        '烟台': [121.39, 37.52],
        '福州': [119.3, 26.08],
        '瓦房店': [121.979603, 39.627114],
        '即墨': [120.45, 36.38],
        '抚顺': [123.97, 41.97],
        '玉溪': [102.52, 24.35],
        '张家口': [114.87, 40.82],
        '阳泉': [113.57, 37.85],
        '莱州': [119.942327, 37.177017],
        '湖州': [120.1, 30.86],
        '汕头': [116.69, 23.39],
        '昆山': [120.95, 31.39],
        '宁波': [121.56, 29.86],
        '湛江': [110.359377, 21.270708],
        '揭阳': [116.35, 23.55],
        '荣成': [122.41, 37.16],
        '连云港': [119.16, 34.59],
        '葫芦岛': [120.836932, 40.711052],
        '常熟': [120.74, 31.64],
        '东莞': [113.75, 23.04],
        '河源': [114.68, 23.73],
        '淮安': [119.15, 33.5],
        '泰州': [119.9, 32.49],
        '南宁': [108.33, 22.84],
        '营口': [122.18, 40.65],
        '惠州': [114.4, 23.09],
        '江阴': [120.26, 31.91],
        '蓬莱': [120.75, 37.8],
        '韶关': [113.62, 24.84],
        '嘉峪关': [98.289152, 39.77313],
        '广州': [113.23, 23.16],
        '延安': [109.47, 36.6],
        '太原': [112.53, 37.87],
        '清远': [113.01, 23.7],
        '中山': [113.38, 22.52],
        '昆明': [102.73, 25.04],
        '寿光': [118.73, 36.86],
        '盘锦': [122.070714, 41.119997],
        '长治': [113.08, 36.18],
        '深圳': [114.07, 22.62],
        '珠海': [113.52, 22.3],
        '宿迁': [118.3, 33.96],
        '咸阳': [108.72, 34.36],
        '铜川': [109.11, 35.09],
        '平度': [119.97, 36.77],
        '佛山': [113.11, 23.05],
        '海口': [110.35, 20.02],
        '江门': [113.06, 22.61],
        '章丘': [117.53, 36.72],
        '肇庆': [112.44, 23.05],
        '大连': [121.62, 38.92],
        '临汾': [111.5, 36.08],
        '吴江': [120.63, 31.16],
        '石嘴山': [106.39, 39.04],
        '沈阳': [123.38, 41.8],
        '苏州': [120.62, 31.32],
        '茂名': [110.88, 21.68],
        '嘉兴': [120.76, 30.77],
        '长春': [125.35, 43.88],
        '胶州': [120.03336, 36.264622],
        '银川': [106.27, 38.47],
        '张家港': [120.555821, 31.875428],
        '三门峡': [111.19, 34.76],
        '锦州': [121.15, 41.13],
        '南昌': [115.89, 28.68],
        '柳州': [109.4, 24.33],
        '三亚': [109.511909, 18.252847],
        '自贡': [104.778442, 29.33903],
        '吉林': [126.57, 43.87],
        '阳江': [111.95, 21.85],
        '泸州': [105.39, 28.91],
        '西宁': [101.74, 36.56],
        '宜宾': [104.56, 29.77],
        '呼和浩特': [111.65, 40.82],
        '成都': [104.06, 30.67],
        '大同': [113.3, 40.12],
        '镇江': [119.44, 32.2],
        '桂林': [110.28, 25.29],
        '张家界': [110.479191, 29.117096],
        '宜兴': [119.82, 31.36],
        '北海': [109.12, 21.49],
        '西安': [108.95, 34.27],
        '金坛': [119.56, 31.74],
        '东营': [118.49, 37.46],
        '牡丹江': [129.58, 44.6],
        '遵义': [106.9, 27.7],
        '绍兴': [120.58, 30.01],
        '扬州': [119.42, 32.39],
        '常州': [119.95, 31.79],
        '潍坊': [119.1, 36.62],
        '重庆': [106.54, 29.59],
        '台州': [121.420757, 28.656386],
        '南京': [118.78, 32.04],
        '滨州': [118.03, 37.36],
        '贵阳': [106.71, 26.57],
        '无锡': [120.29, 31.59],
        '本溪': [123.73, 41.3],
        '克拉玛依': [84.77, 45.59],
        '渭南': [109.5, 34.52],
        '马鞍山': [118.48, 31.56],
        '宝鸡': [107.15, 34.38],
        '焦作': [113.21, 35.24],
        '句容': [119.16, 31.95],
        '北京': [116.46, 39.92],
        '徐州': [117.2, 34.26],
        '衡水': [115.72, 37.72],
        '包头': [110, 40.58],
        '绵阳': [104.73, 31.48],
        '乌鲁木齐': [87.68, 43.77],
        '枣庄': [117.57, 34.86],
        '杭州': [120.19, 30.26],
        '淄博': [118.05, 36.78],
        '鞍山': [122.85, 41.12],
        '溧阳': [119.48, 31.43],
        '库尔勒': [86.06, 41.68],
        '安阳': [114.35, 36.1],
        '开封': [114.35, 34.79],
        '济南': [117, 36.65],
        '德阳': [104.37, 31.13],
        '温州': [120.65, 28.01],
        '九江': [115.97, 29.71],
        '邯郸': [114.47, 36.6],
        '临安': [119.72, 30.23],
        '兰州': [103.73, 36.03],
        '沧州': [116.83, 38.33],
        '临沂': [118.35, 35.05],
        '南充': [106.110698, 30.837793],
        '天津': [117.2, 39.13],
        '富阳': [119.95, 30.07],
        '泰安': [117.13, 36.18],
        '诸暨': [120.23, 29.71],
        '郑州': [113.65, 34.76],
        '哈尔滨': [126.63, 45.75],
        '聊城': [115.97, 36.45],
        '芜湖': [118.38, 31.33],
        '唐山': [118.02, 39.63],
        '平顶山': [113.29, 33.75],
        '邢台': [114.48, 37.05],
        '德州': [116.29, 37.45],
        '济宁': [116.59, 35.38],
        '荆州': [112.239741, 30.335165],
        '宜昌': [111.3, 30.7],
        '义乌': [120.06, 29.32],
        '丽水': [119.92, 28.45],
        '洛阳': [112.44, 34.7],
        '秦皇岛': [119.57, 39.95],
        '株洲': [113.16, 27.83],
        '石家庄': [114.48, 38.03],
        '莱芜': [117.67, 36.19],
        '常德': [111.69, 29.05],
        '保定': [115.48, 38.85],
        '湘潭': [112.91, 27.87],
        '金华': [119.64, 29.12],
        '岳阳': [113.09, 29.37],
        '长沙': [113, 28.21],
        '衢州': [118.88, 28.97],
        '廊坊': [116.7, 39.53],
        '菏泽': [115.480656, 35.23375],
        '合肥': [117.27, 31.86],
        '武汉': [114.31, 30.52],
        '大庆': [125.03, 46.58]
    };
    var convertData = function (data) {
        var res = [];
        for (var i = 0; i < data.length; i++) {
            var geoCoord = geoCoordMap[data[i].name];
            if (geoCoord) {
                res.push({
                    name: data[i].name,
                    value: geoCoord.concat(data[i].value)
                });
            }
        }
        return res;
    };

    let option = {
        // backgroundColor: '#404a59',
        /***  title: {
             text: '实时行驶车辆',
            subtext: 'data from PM25.in',
            sublink: 'http://www.pm25.in',
            left: 'center',
            textStyle: {
                color: '#fff'
            }
        },**/
        tooltip: {
            trigger: 'item'
        },
        geo: {
            map: 'china',
            zoom: 1.1,//放大
            label: {
                emphasis: {
                    show: false
                }
            },
            roam: true,
            itemStyle: {
                normal: {
                    areaColor: 'rgba(2,37,101,.5)',
                    borderColor: 'rgba(112,187,252,.5)'
                },
                emphasis: {
                    areaColor: 'rgba(2,37,101,.8)'
                }
            }
        },
        series: [
            {
                name: '消费金额',
                type: 'effectScatter',
                coordinateSystem: 'geo',
                rippleEffect: {
                    brushType: 'stroke'
                },
                data: convertData(data),
                symbolSize: function (val) {
                    return val[2] / 15;
                },
                label: {
                    normal: {
                        formatter: '{b}',
                        position: 'right',
                        show: false
                    },
                    emphasis: {
                        show: true
                    }
                },
                itemStyle: {
                    normal: {
                        color: '#ffeb7b'
                    }
                }
            }
        ]
    };
    myChart.setOption(option);
    window.addEventListener("resize", function () {
        myChart.resize();
    });
}



export function echarts_16() {

    registerMap();

    /*大屏*/
    var geoCoordMap = {
        '新疆玛纳斯基地': [86.22, 44.30],
        '九江': [116.00, 29.70],
        '新乡': [116.402217, 35.311657],
        ' ': [79.92, 37.12],
        '  ': [86.85, 47.70],
        '若羌县': [88.17, 39.02],
        '上海': [121.4648, 31.2891],
        '东莞': [113.8953, 22.901],
        '东营': [118.7073, 37.5513],
        '中山': [113.4229, 22.478],
        '临汾': [111.4783, 36.1615],
        '临沂': [118.3118, 35.2936],
        '丹东': [124.541, 40.4242],
        '丽水': [119.5642, 28.1854],
        '乌鲁木齐': [87.9236, 43.5883],
        '佛山': [112.8955, 23.1097],
        '保定': [115.0488, 39.0948],
        '兰州': [103.5901, 36.3043],
        '包头': [110.3467, 41.4899],
        '北京': [116.4551, 40.2539],
        '北海': [109.314, 21.6211],
        '南京': [118.8062, 31.9208],
        '南宁': [108.479, 23.1152],
        '南昌': [116.0046, 28.6633],
        '南通': [121.1023, 32.1625],
        '厦门': [118.1689, 24.6478],
        '台州': [121.1353, 28.6688],
        '合肥': [117.29, 32.0581],
        '呼和浩特': [111.4124, 40.4901],
        '咸阳': [108.4131, 34.8706],
        '哈尔滨': [127.9688, 45.368],
        '唐山': [118.4766, 39.6826],
        '嘉兴': [120.9155, 30.6354],
        '大同': [113.7854, 39.8035],
        '大连': [122.2229, 39.4409],
        '天津': [117.4219, 39.4189],
        '太原': [112.3352, 37.9413],
        '威海': [121.9482, 37.1393],
        '宁波': [121.5967, 29.6466],
        '宝鸡': [107.1826, 34.3433],
        '宿迁': [118.5535, 33.7775],
        '常州': [119.4543, 31.5582],
        '广州': [113.5107, 23.2196],
        '廊坊': [116.521, 39.0509],
        '延安': [109.1052, 36.4252],
        '张家口': [115.1477, 40.8527],
        '徐州': [117.5208, 34.3268],
        '德州': [116.6858, 37.2107],
        '惠州': [114.6204, 23.1647],
        '成都': [103.9526, 30.7617],
        '扬州': [119.4653, 32.8162],
        '承德': [117.5757, 41.4075],
        '拉萨': [91.1865, 30.1465],
        '无锡': [120.3442, 31.5527],
        '日照': [119.2786, 35.5023],
        '昆明': [102.9199, 25.4663],
        '杭州': [119.5313, 29.8773],
        '枣庄': [117.323, 34.8926],
        '柳州': [109.3799, 24.9774],
        '株洲': [113.5327, 27.0319],
        '武汉': [114.3896, 30.6628],
        '汕头': [117.1692, 23.3405],
        '江门': [112.6318, 22.1484],
        '沈阳': [123.1238, 42.1216],
        '沧州': [116.8286, 38.2104],
        '河源': [114.917, 23.9722],
        '泉州': [118.3228, 25.1147],
        '泰安': [117.0264, 36.0516],
        '泰州': [120.0586, 32.5525],
        '济南': [117.1582, 36.8701],
        '济宁': [116.8286, 35.3375],
        '海口': [110.3893, 19.8516],
        '淄博': [118.0371, 36.6064],
        '淮安': [118.927, 33.4039],
        '深圳': [114.5435, 22.5439],
        '清远': [112.9175, 24.3292],
        '温州': [120.498, 27.8119],
        '渭南': [109.7864, 35.0299],
        '湖州': [119.8608, 30.7782],
        '湘潭': [112.5439, 27.7075],
        '滨州': [117.8174, 37.4963],
        '潍坊': [119.0918, 36.524],
        '烟台': [120.7397, 37.5128],
        '玉溪': [101.9312, 23.8898],
        '珠海': [113.7305, 22.1155],
        '盐城': [120.2234, 33.5577],
        '盘锦': [121.9482, 41.0449],
        '石家庄': [114.4995, 38.1006],
        '福州': [119.4543, 25.9222],
        '秦皇岛': [119.2126, 40.0232],
        '绍兴': [120.564, 29.7565],
        '聊城': [115.9167, 36.4032],
        '肇庆': [112.1265, 23.5822],
        '舟山': [122.2559, 30.2234],
        '苏州': [120.6519, 31.3989],
        '莱芜': [117.6526, 36.2714],
        '菏泽': [115.6201, 35.2057],
        '营口': [122.4316, 40.4297],
        '葫芦岛': [120.1575, 40.578],
        '衡水': [115.8838, 37.7161],
        '衢州': [118.6853, 28.8666],
        '西宁': [101.4038, 36.8207],
        '西安': [109.1162, 34.2004],
        '贵阳': [106.6992, 26.7682],
        '连云港': [119.1248, 34.552],
        '邢台': [114.8071, 37.2821],
        '邯郸': [114.4775, 36.535],
        '郑州': [113.4668, 34.6234],
        '鄂尔多斯': [108.9734, 39.2487],
        '重庆': [107.7539, 30.1904],
        '金华': [120.0037, 29.1028],
        '铜川': [109.0393, 35.1947],
        '银川': [106.3586, 38.1775],
        '镇江': [119.4763, 31.9702],
        '长春': [125.8154, 44.2584],
        '长沙': [113.0823, 28.2568],
        '长治': [112.8625, 36.4746],
        '阳泉': [113.4778, 38.0951],
        '青岛': [120.4651, 36.3373],
        '韶关': [113.7964, 24.7028],
        '宜宾': [103.36, 27.50],
        '泸州': [105.442258, 28.871810],
    };

    var BJData = [
        [{
            name: '重庆'
        }, {
            name: '重庆',
            value: 200
        }],
        [{
            name: '重庆'
        }, {
            name: '呼和浩特',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '宜宾',
            value: 80
        }],


        [{
            name: '重庆'
        }, {
            name: '泸州',
            value: 80
        }],
        [{
            name: '重庆'
        }, {
            name: '哈尔滨',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '石家庄',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '北京',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '长春',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '新乡',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '贵阳',
            value: 80
        }],
        [{
            name: '重庆'
        }, {
            name: '南宁',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '济南',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '太原',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '西安',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '武汉',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '合肥',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '南京',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '沈阳',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '成都',
            value: 50
        }],

        [{
            name: '重庆'
        }, {
            name: '新疆玛纳斯基地',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '  ',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: ' ',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '呼和浩特',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '昆明',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '成都',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '兰州',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '银川',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '西宁',
            value: 50
        }],


        [{
            name: '重庆'
        }, {
            name: '九江',
            value: 50
        }],

        [{
            name: '重庆'
        }, {
            name: '长沙',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '武汉',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '南昌',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '合肥',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '南京',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '福州',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '上海',
            value: 50
        }],
        [{
            name: '重庆'
        }, {
            name: '深圳',
            value: 50
        }],

    ];



    var SHData = [
        [{
            name: '九江'
        }, {
            name: '九江',
            value: 200
        }],

        [{
            name: '九江'
        }, {
            name: '长沙',
            value: 95
        }],
        [{
            name: '九江'
        }, {
            name: '武汉',
            value: 30
        }],
        [{
            name: '九江'
        }, {
            name: '南昌',
            value: 20
        }],
        [{
            name: '九江'
        }, {
            name: '合肥',
            value: 70
        }],
        [{
            name: '九江'
        }, {
            name: '南京',
            value: 60
        }],
        [{
            name: '九江'
        }, {
            name: '福州',
            value: 50
        }],
        [{
            name: '九江'
        }, {
            name: '上海',
            value: 100
        }],
        [{
            name: '九江'
        }, {
            name: '深圳',
            value: 100
        }],

    ];

    var GZData = [
        [{
            name: '新疆玛纳斯基地'
        }, {
            name: '新疆玛纳斯基地',
            value: 200
        }],
        [{
            name: '新疆玛纳斯基地'
        }, {
            name: '  ',
            value: 90
        }],
        [{
            name: '新疆玛纳斯基地'
        }, {
            name: ' ',
            value: 40
        }],
        [{
            name: '新疆玛纳斯基地'
        }, {
            name: '呼和浩特',
            value: 90
        }],
        [{
            name: '新疆玛纳斯基地'
        }, {
            name: '昆明',
            value: 40
        }],
        [{
            name: '新疆玛纳斯基地'
        }, {
            name: '成都',
            value: 10
        }],
        [{
            name: '新疆玛纳斯基地'
        }, {
            name: '兰州',
            value: 95
        }],
        [{
            name: '新疆玛纳斯基地'
        }, {
            name: '银川',
            value: 90
        }],
        [{
            name: '新疆玛纳斯基地'
        }, {
            name: '西宁',
            value: 80
        }],

    ];

    var planePath = 'path://M.6,1318.313v-89.254l-319.9-221.799l0.073-208.063c0.521-84.662-26.629-121.796-63.961-121.491c-37.332-0.305-64.482,36.829-63.961,121.491l0.073,208.063l-319.9,221.799v89.254l330.343-157.288l12.238,241.308l-134.449,92.931l0.531,42.034l175.125-42.917l175.125,42.917l0.531-42.034l-134.449-92.931l12.238-241.308L1705';
    // var planePath = 'path://';
    var convertData = function (data) {
        var res = [];
        for (var i = 0; i < data.length; i++) {
            var dataItem = data[i];
            var fromCoord = geoCoordMap[dataItem[0].name];
            var toCoord = geoCoordMap[dataItem[1].name];
            if (fromCoord && toCoord) {
                res.push([{
                    coord: fromCoord
                }, {
                    coord: toCoord
                }]);
            }
        }
        return res;
    };

    var color = ['#3ed4ff', '#ffa022', '#a6c84c'];
    var series = [];
    [
        ['重庆', BJData],

    ].forEach(function (item, i) {
        series.push({
            name: item[0] + ' Top10',
            type: 'lines',
            zlevel: 1,
            effect: {
                show: true,
                period: 6,
                trailLength: 0.7,
                color: '#fff',
                symbolSize: 3
            },
            lineStyle: {
                normal: {
                    color: color[i],
                    width: 0,
                    curveness: 0.2
                }
            },
            data: convertData(item[1])
        }, {
            name: item[0] + ' Top10',
            type: 'lines',
            zlevel: 2,
            effect: {
                show: true,
                period: 6,
                trailLength: 0,
                symbol: planePath,
                symbolSize: 15
            },
            lineStyle: {
                normal: {
                    color: color[i],
                    width: 1,
                    opacity: 0.4,
                    curveness: 0.2
                }
            },
            data: convertData(item[1])
        }, {
            name: item[0] + ' Top10',
            type: 'effectScatter',
            coordinateSystem: 'geo',
            zlevel: 2,
            rippleEffect: {
                brushType: 'stroke'
            },
            label: {
                normal: {
                    show: true,
                    position: 'right',
                    formatter: '{b}'
                }
            },
            symbolSize: function (val) {
                return val[2] / 8;
            },
            itemStyle: {
                normal: {
                    color: color[i]
                }
            },
            data: item[1].map(function (dataItem) {
                return {
                    name: dataItem[1].name,
                    value: geoCoordMap[dataItem[1].name].concat([dataItem[1].value])
                };
            })
        });
    });

    let option = {
        backgroundColor: '#080a20',
        title: {
            left: 'left',
            textStyle: {
                color: '#fff'
            }
        },
        tooltip: {
            trigger: 'item'
        },
        legend: {
            orient: 'vertical',
            top: 'bottom',
            left: 'right',
            data: ['北京 Top10', '上海 Top10', '广州 Top10'],
            textStyle: {
                color: '#fff'
            },
            selectedMode: 'single'
        },
        geo: {
            map: 'china',
            zoom: 1.2,
            label: {
                emphasis: {
                    show: false
                }
            },
            roam: true,
            itemStyle: {
                normal: {
                    areaColor: '#142957',
                    borderColor: '#0692a4'
                },
                emphasis: {
                    areaColor: '#0b1c2d'
                }
            }
        },
        series: series
    };
    var myChart = echarts.init(document.getElementById('map'));
    myChart.setOption(option);
    window.addEventListener("resize", function () {
        myChart.resize();
    });

    // var myecharts = echarts.init($('.map .geo')[0])
    // myecharts.setOption(option)
}
// })

export function echartsKq(a) {
    var chartDom = document.getElementById('echartsKq');
    var myChart = echarts.init(chartDom);
    var option;

    option = {
        title: {
            // text: 'Referer of a Website',
            // subtext: 'Fake Data',
            left: 'center'
        },
        tooltip: {
            trigger: 'item'
        },
        // legend: {
        // 	// orient: 'vertical',
        // 	// left: 'left'
        // },
        series: [
            {
                name: '载具数量',
                type: 'pie',
                // radius: '80%',
                radius: [15, 80],
                center: ['50%', '50%'],
                roseType: 'area',
                itemStyle: {
                    borderRadius: 8
                },
                data:
                    a,
                label: {
                    normal: {
                        formatter: '{b}:{c}',
                        textStyle: {
                            fontWeight: 'normal',
                            fontSize: 18
                        }
                    }
                },
                emphasis: {
                    itemStyle: {
                        shadowBlur: 10,
                        shadowOffsetX: 0,
                        shadowColor: 'rgba(0, 0, 0, 0.5)'
                    }
                }
            }
        ],
        itemStyle: {
            normal: {
                show: true,
                formatter: '{b}: {c}({d}%)',
                color: function (colors) {
                    var colorList = [
                        '#fc8251',
                        '#5470c6',
                        '#91cd77',
                        '#ef6567',
                        '#f9c956',
                        '#75bedc',

                    ];
                    return colorList[colors.dataIndex];
                }

            },
        }
    };


    option && myChart.setOption(option);

}
export function echartsBcs(b) {
    var chartDom = document.getElementById('echartBcs');
    var myChart = echarts.init(chartDom);
    var option;

    option = {
        title: {
            // text: 'Referer of a Website',
            // subtext: 'Fake Data',
            left: 'center'
        },
        tooltip: {
            trigger: 'item'
        },
        // legend: {
        // 	// orient: 'vertical',
        // 	// left: 'left'
        // },
        series: [
            {
                name: '载具数量',
                type: 'pie',
                // radius: '80%',
                radius: [20, 70],
                center: ['50%', '50%'],
                roseType: 'area',
                itemStyle: {
                    borderRadius: 8
                },
                data:
                    b,
                label: {
                    normal: {
                        formatter: '{b}:({d}%)',
                        textStyle: {
                            fontWeight: 'normal',
                            fontSize: 18
                        }
                    }
                },
                emphasis: {
                    itemStyle: {
                        shadowBlur: 10,
                        shadowOffsetX: 0,
                        shadowColor: 'rgba(0, 0, 0, 0.5)'
                    }
                }
            }
        ],
        itemStyle: {
            normal: {
                color: function (colors) {
                    var colorList = [
                        '#fc8251',
                        '#5470c6',
                        '#91cd77',
                        '#ef6567',
                        '#f9c956',
                        '#75bedc',

                    ];
                    return colorList[colors.dataIndex];
                }
            },
        }
    };


    option && myChart.setOption(option);

}




export function echarts_22(c) {
    let aa = []; let bb = []
    let dd = []
    for (let a = 0; a < c.length; a++) {
        var o1 = new Object();
        aa.push(c[a].name)
        bb.push(c[a].value)
    }

    // 基于准备好的dom，初始化echarts实例
    var myChart = echarts.init(document.getElementById('echart22'));
    let option = {
        //  backgroundColor: '#00265f',
        tooltip: {

            trigger: 'axis',
            axisPointer: {
                type: 'shadow'
            }
        },
        legend: {
            data: [],

            top: '5%',
            textStyle: {
                color: "#fff",
                fontSize: '12',
            },
            itemGap: 35
        },
        grid: {
            left: '0%',
            top: '40px',
            right: '0%',
            bottom: '0',
            containLabel: true
        },
        xAxis: [{
            type: 'category',
            // data: ['裕同', '美睫', '中科', '顺达齐', '天泰', '海普', '宝晶', '鑫噗', '启航', '金鼎', '锋远', '宏太阳'],
            data: aa,
            axisLine: {
                show: true,
                lineStyle: {
                    color: "rgba(255,255,255,.1)",
                    width: 1,
                    type: "solid"
                },
            },
            axisTick: {
                show: false,
            },
            axisLabel: {
                interval: 0,
                // rotate:50,
                show: true,
                splitNumber: 5,
                textStyle: {
                    color: "rgba(255,255,255,.6)",
                    fontSize: '12',
                },
            },
        }],
        yAxis: [{
            type: 'value',
            axisLabel: {
                //    formatter: '{value} 个',
                formatter: '{value} 个',
                show: true,
                textStyle: {
                    color: "rgba(255,255,255,.6)",
                    fontSize: '12',
                },
            },
            axisTick: {
                show: false,
            },
            axisLine: {
                show: true,
                lineStyle: {
                    color: "rgba(255,255,255,.1	)",
                    width: 1,
                    type: "solid"
                },
            },
            splitLine: {
                lineStyle: {
                    color: "rgba(255,255,255,.1)",
                }
            }
        }],
        series: {
            data: bb,
            type: 'bar',
            label: {
                normal: {
                    show: true,//开启显示
                    position: 'top',//柱形上方
                }
            },
        },
    };

    // 使用刚指定的配置项和数据显示图表。
    myChart.setOption(option);
    window.addEventListener("resize", function () {
        myChart.resize();
    });
}

export function echarts_33(c) {
    let yanse = ['#FFBF00', '#248ff7', '#62c98d', '#37A2FF', '#2f89cf'];
    let years = [];
    let dataArray = [];
    for (let i = 0; i < c.length; i++) {
        let year = c[i].yearTj;
        if (years == []) {
            years.push(year)
        } else if (years.indexOf(year) == -1) {
            years.push(year)
        }
    }

    for (let y = 0; y < years.length; y++) {
        var o = new Object();
        o.name = years[y];
        o.type = 'line';
        o.smooth = true;
        let purNums = [];
        for (let w = 0; w < c.length; w++) {
            if (c[w].yearTj == years[y]) {
                purNums.push(parseInt(c[w].saleNum));
            }
        }
        o.data = purNums;
        o.itemStyle = {
            normal: {
                color: yanse[y],
                opacity: 1,
                barBorderRadius: 5
            }
        };
        dataArray.push(o)
    }

    // 基于准备好的dom，初始化echarts实例
    var myChart = echarts.init(document.getElementById('echart33'));
    let option = {
        //  backgroundColor: '#00265f',
        tooltip: {
            trigger: 'axis',
            axisPointer: {
                type: 'shadow'
            }
        },
        legend: {
            data: years,
            top: '5%',
            textStyle: {
                color: "#fff",
                fontSize: '12',

            },
            itemGap: 35
        },
        grid: {
            left: '0%',
            top: '40px',
            right: '0%',
            bottom: '0',
            containLabel: true
        },
        xAxis: [{
            type: 'category',
            data: ['23/1', '24/1', '24/2', '24/3', '24/4', '24/5', '24/6', '24/7', '24/8', '24/9', '24/10', '24/11', '24/12'],
            axisLine: {
                show: true,
                lineStyle: {
                    color: "rgba(255,255,255,.1)",
                    width: 1,
                    type: "solid"
                },
            },
            axisTick: {
                show: false,
            },
            axisLabel: {
                interval: 0,
                // rotate:50,
                show: true,
                splitNumber: 15,
                textStyle: {
                    color: "rgba(255,255,255,.6)",
                    fontSize: '12',
                },
            },
        }],
        yAxis: [{
            type: 'value',
            axisLabel: {
                // formatter: '{value} 个',
                formatter: '{value} 次',
                show: true,
                textStyle: {
                    color: "rgba(255,255,255,.6)",
                    fontSize: '12',
                },
            },
            axisTick: {
                show: false,
            },
            axisLine: {
                show: true,
                lineStyle: {
                    color: "rgba(255,255,255,.1	)",
                    width: 1,
                    type: "solid"
                },
            },
            splitLine: {
                lineStyle: {
                    color: "rgba(255,255,255,.1)",
                }
            }
        }],
        series: [
            {
                data: [245, 250, 265, 250, 256, 320, 330, 340, 345, 355, 335, 345, 348],
                type: 'line'
            }
        ]
    };

    // 使用刚指定的配置项和数据显示图表。
    myChart.setOption(option);
    window.addEventListener("resize", function () {
        myChart.resize();
    });
}

export function echarts_99(c) {
    let yanse = ['#FFBF00', '#248ff7', '#62c98d', '#37A2FF', '#2f89cf'];
    let years = [];
    let dataArray = [];
    for (let i = 0; i < c.length; i++) {
        let year = c[i].yearTj;
        if (years == []) {
            years.push(year)
        } else if (years.indexOf(year) == -1) {
            years.push(year)
        }
    }

    for (let y = 0; y < years.length; y++) {
        var o = new Object();
        o.name = years[y];
        o.type = 'bar';
        o.barWidth = '25%';
        let purNums = [];
        for (let w = 0; w < c.length; w++) {
            if (c[w].yearTj == years[y]) {
                purNums.push(parseInt(c[w].blpNum));
            }
        }
        o.data = purNums;
        o.itemStyle = {
            normal: {
                color: yanse[y],
                barBorderRadius: 11,


            },
        };
        dataArray.push(o)

    }
    var myChart = echarts.init(document.getElementById('echart99'));
    let option = {
        tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' },
            formatter: '{b}走势',
        },
        legend: {
            x: 'center',
            y: '10',
            icon: 'circle',
            itemGap: 8,
            textStyle: { color: 'rgba(255,255,255,1)' },
            itemWidth: 10,
            itemHeight: 10,
        },
        grid: {
            left: '0',
            top: '40',
            right: '15',
            bottom: '0',
            containLabel: true
        },
        xAxis: {
            type: 'category',
            data: ['川EJ50P6', '川EHK536', '川E73367', '渝D76605', '川E79623'],
            axisLine: { show: false },

            axisLabel: {
                textStyle: {
                    color: 'rgba(255,255,255,.5)',

                }
            },
        },

        yAxis: {
            type: 'value',
            splitNumber: 4,
            axisLine:
            {
                show: false
            },

            axisTick: { show: false },
            splitLine: {
                show: true,
                lineStyle: {
                    color: 'rgba(255,255,255,0.05)'
                }
            },

            axisLabel: {
                formatter: '{value} 次',
                show: true,
                textStyle: {
                    color: "rgba(255,255,255,.6)",
                    fontSize: '12',
                },
            },
        },
        series: [

            {

                label: {
                    normal: {
                        show: true,//开启显示
                        position: 'top',//柱形上方
                    }
                },
                data: [591, 583, 601, 594, 592, 599],
                type: 'bar',
            }
        ]
    };
    myChart.setOption(option);
    window.addEventListener("resize", function () {
        myChart.resize();
    });
}













