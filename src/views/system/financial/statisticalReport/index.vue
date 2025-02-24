<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="统计时段" >
        <el-date-picker
          v-model="dateRange"
          style="width: 240px"
          value-format="yyyy-MM-dd"
          type="monthrange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :picker-options="pickerOptions"
        ></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

        <div class="chart-container">
          <div class="echart" id="mychart" :style="myChartStyle"></div>
        </div>

  </div>

</template>

<script>
import { listExpense2, getExpense, delExpense, addExpense, updateExpense,listPass,listMonthlyAmountChart } from "@/api/system/financial/expense";
import * as echarts from "echarts";
export default {
  name: "StatisticalReport",
  data() {
    return {
      //时间组件最近一年
      pickerOptions: {
        shortcuts: [ {
          text: '最近一个月',
          onClick(picker) {
            const end = new Date();
            const start = new Date();
            start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
            picker.$emit('pick', [start, end]);
          }
        }, {
          text: '最近三个月',
          onClick(picker) {
            const end = new Date();
            const start = new Date();
            start.setTime(start.getTime() - 3600 * 1000 * 24 * 90);
            picker.$emit('pick', [start, end]);
          }
        },
          {
            text: '最近六个月',
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 180);
              picker.$emit('pick', [start, end]);
            }
          },
          {
            text: '最近一年',
            onClick(picker) {
              const end = new Date();
              const start = new Date();
              start.setTime(start.getTime() - 3600 * 1000 * 24 * 360);
              picker.$emit('pick', [start, end]);
            }
          },
        ]
      },
      xData: [], //横坐标
      yData: [], //数据
      myChartStyle: { float: "left", width: "100%", height: "400px" }, //图表样式

      // 日期范围
      dateRange: [],
      currentDataId:null,
      //费用列表
      expenseList: [],
      // 显示搜索条件
      showSearch: true,
      // 查询参数
      queryParams: {
        subjectId: null,
        projectId: null,
        subjectName: null,
        projectName: null,
        // 开始与结束日期的值
        dateRange: [],
      },
      queryParamsStatus:{
        status:'0',
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
      }
    };
  },
  created() {

  },
  mounted () {
    this.initData();
    this.defaultDate();
    // this.initEcharts();
  },

  methods: {
// 初始化默认时间
    defaultDate() {
      let year = new Date().getFullYear();
      let lastYear = year - 1;
      let month = new Date().getMonth()+1;
      let lastMonth = month+1;
      let day = new Date().getDate();
      var beg = lastYear + '-' + lastMonth + '-1' ;
      var end = year + '-' + month + '-1' ;
      this.dateRange = [beg, end] //将值设置给插件绑定的数据
    },

    initEcharts() {
      // 基本柱状图
      const option = {
        title: {
          text: '月度费用统计图',
          subtext: '月份费用',
          left: 'center'
        },
        xAxis: {
          data: this.xData
        },
        yAxis: {},
        series: [
          {
            type: "bar", //形状为柱状图
            data: this.yData,
            label: { //柱体上显示数值
              show: true,//开启显示
              position: 'top',//在上方显示
              textStyle: {//数值样式
                fontSize: '7px',
                color: '#666'
              },
              formatter: '{c}',
            },
            itemStyle: {
              normal: {
                color: {
                  type: 'linear',
                  x: 0,
                  y: 0,
                  x2: 0,
                  y2: 1,
                  colorStops: [{
                    offset: 0, color: '#5CADFF' // 0% 处的颜色
                  }, {
                    offset: 1, color: '#0180FF' // 100% 处的颜色
                  }],
                  global: false // 缺省为 false
                }
              }
            },

          },

        ],
      };
      const myChart = echarts.init(document.getElementById("mychart"));
      myChart.setOption(option);
      //随着屏幕大小调节图表
      window.addEventListener("resize", () => {
        myChart.resize();
      });
    },

    //动态获取饼状图的数据
    initData() {
      this.xData = [];
      this.yData = [];
      listMonthlyAmountChart(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.expenseList = response.rows;
        for (let i = 0; i < this.expenseList.length; i++) {
          this.xData.push(this.expenseList[i].expenseMonth);
          this.yData.push(this.expenseList[i].expenseMoney);
        }
        this.initEcharts();
      });
    },

    // 表单重置
    reset() {
      this.form = {
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.initData();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.dateRange = [];
      this.resetForm("queryForm");
      this.handleQuery();
      this.defaultDate();
    },
  }
};
</script>

<style scoped>
.chart-container {
  margin-top: 100px;
  width: 100%;
  float: left;
}
</style>
