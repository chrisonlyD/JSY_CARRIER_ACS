<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">

      <el-form-item label="物料名称/编号" prop="materialCode" label-width="90px">
        <el-input
          v-model="queryParams.materialCode"
          placeholder="请输入物料名称/编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="存货地点" prop="topName" label-width="90px">
<!--        <el-input-->
<!--          v-model="queryParams.topName"-->
<!--          placeholder="请输入存货地点"-->
<!--          clearable-->
<!--          @keyup.enter.native="handleQuery"-->
<!--        />-->
        <el-select v-model="queryParams.topName" placeholder="请选择存货地点" clearable>
          <el-option
            v-for="item in options"
            :key="item.value"
            :label="item.label"
            :value="item.value">
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item label="时间">
        <el-date-picker
          v-model="dateRange"
          style="width: 240px"
          value-format="yyyy-MM-dd"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        ></el-date-picker>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
        >导出</el-button>
      </el-form-item>
      <el-tooltip class="item" style="margin-right:100px" effect="dark" content="本操作需要时间，可能需要30分钟左右，请耐心等待" placement="top-start">
        <el-button type="success" icon="el-icon-help" plain style="margin-left:100px" size="mini" @click="tjSfcCurrday" :disabled="loadingCurr">统计当日收发存数据</el-button>
      </el-tooltip>
    </el-form>

    <el-table v-loading="loading" :data="historyList" @selection-change="handleSelectionChange">
      <el-table-column label="序号" align="center" type="index" min-width="60"/>
      <el-table-column label="物料编号" align="center" prop="materialCode" min-width="130">
      </el-table-column>
      <el-table-column label="物料名称" align="center" prop="materialName" min-width="250px"/>
<!--      <el-table-column label="存货地点" align="center" prop="stockAddress" min-width="130" />-->
      <el-table-column label="存货地点" align="center" prop="topName" min-width="130" />
      <el-table-column label="期初数量" align="center" prop="srcQty" min-width="100"/>
      <el-table-column label="入库数量" align="center" prop="inQty" min-width="100"/>
      <el-table-column label="出库数量" align="center" prop="outQty" min-width="100"/>
      <el-table-column label="结存数量" align="center" prop="resultQty" min-width="100"/>
    </el-table>
    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

  </div>
</template>

<script>
// 收发存汇总表
import { listDay,listSummayDay,sfcTjSummaryDayCurr } from "@/api/system/logistics/report/day";
import {getWarehouse11} from "@/api/system/warehouse";
export default {
  name: "MaterialDetailsMoonday",
  data() {
    return {
      //当日日结表-同步表
      loadingCurr: false,
     // 库房数据
     kwList: [],
      options: [{
        value: '共丰泸州库房',
        label: '共丰泸州库房'
      }, {
        value: '包材商',
        label: '包材商'
      }, {
        value: '泸州老窖',
        label: '泸州老窖'
      }],
      //当前的History
      currentHistory: [],
      // 日期范围
      dateRange: [],
      total1:0,
      // 遮罩层
      loading: false,
      // 选中数组
      ids: [],
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 物料移动记录管理表格数据
      historyList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        customerType: null,
        topName: null,
        stockAddress:null,
        materialCode: null,
        materialName: null,
        // 开始与结束日期的值
        dateRange: []
      },
      queryParamsSaleList: {
         pageNum: 1,
         pageSize: 10,
        materialCode: null,
        operationLocation: null,
        // 开始与结束日期的值
        dateRange2: [],
        warehouseName:null
      },
      // 表单参数
      form: {
        // 新增弹框下面表格的数据
        saleList: [],
      },
      // 表单校验
      rules: {
      }
    };
  },
  created() {
    // this.getList();
    // this.getWarehouse();
  },
  destroyed() {
    this.loadingCurr = false;
  },
  methods: {
    /** 查询物料移动记录管理列表 */
    getList() {
      this.loading = true;
      listSummayDay(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.dateRange2 = this.dateRange;
        this.queryParamsSaleList.dateRange2 = this.queryParams.dateRange;
        this.historyList = response.rows;
        this.total = response.total;
        this.loading = false;
      }).catch(error => {
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        pageNum: 1,
        pageSize: 10,
        customerType: null,
        topName: null,
        stockAddress:null,
        materialCode: null,
        materialName: null,
        // 开始与结束日期的值
        dateRange: []
      };
      this.resetForm("form");
    },
    /*统计当天收发存数据*/
    tjSfcCurrday(){
      this.$confirm('此操作将耗费30分钟左右, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
          this.loadingCurr = true;
          sfcTjSummaryDayCurr().then(response => {
            // this.loadingCurr = false;
          }).catch(error => {
            // this.loadingCurr = false;
          });
      }).catch(() => {
        // this.$message({
        //   type: 'info',
        //   message: '已取消'
        // });
      });
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.queryParams.pageSize = 10;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.dateRange = [];
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('/system/day/sfcTjListExport', {
        ...this.queryParams
      }, `收发存汇总报表_${new Date().getTime()}.xlsx`)
    },

    //仓库树
    getWarehouse() {
        getWarehouse11(this.queryParams).then(response => {
          let arr=[];
          for(let a=0;response.rows.length>a;a++){
              if(response.rows[a].warehouseName=='共丰泸州库房'){
                  arr.push(response.rows[a]);
              }
          }
          for(let a=0;response.rows.length>a;a++){
              if(response.rows[a].warehouseName=='泸州老窖'){
                  arr.push(response.rows[a]);
              }
          }
          for(let a=0;response.rows.length>a;a++){
              if(response.rows[a].warehouseName!='泸州老窖' && response.rows[a].warehouseName!='共丰泸州库房' ){
                  arr.push(response.rows[a]);
              }
          }
          this.kwList = this.handleTree(arr, "id");
        });
    },


  }
};
</script>
