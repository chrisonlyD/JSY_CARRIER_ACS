<template>
    <div class="app-container">
      <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
        <el-form-item label="物料编号/名称" prop="materialCode" label-width = "100px">
          <el-input
            v-model="queryParams.materialCode"
            placeholder="请输入物料编号/名称"
            clearable
            @keyup.enter.native="handleQuery"
          />
        </el-form-item>

        <el-form-item label="采购订单" prop="purchaseOrderCode">
          <el-input
            v-model="queryParams.purchaseOrderCode"
            placeholder="请输入采购订单"
            clearable
            @keyup.enter.native="handleQuery"
          />
        </el-form-item>

        <el-form-item label="供应商" prop="customerCode">
          <el-input
            v-model="queryParams.customerCode"
            placeholder="请输入供应商"
            clearable
            @keyup.enter.native="handleQuery"
          />
        </el-form-item>

        <el-form-item label="订单类型" prop="purchaseType" >
        <el-select style="width: 100px"
          v-model="queryParams.purchaseType"
          placeholder="请选择"
          clearable
        >
          <el-option
            v-for="dict in dict.type.tb_purchase_order_type"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
        <el-form-item label="创建时间">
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
          <el-button type="primary" icon="el-icon-download" size="mini" @click="handleExport">导出</el-button>
        </el-form-item>
      </el-form>

      <el-table v-loading="loading" :data="historyList" >
        <el-table-column label="序号" align="center" type="index"  min-width="60px"/>
        <el-table-column label="采购订单" align="center" prop="purchaseOrderCode" min-width="150px"/>
        <el-table-column label="订单类型" align="center" prop="purchaseType"  min-width="120px">
            <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_purchase_order_type" :value="scope.row.purchaseType"/>
        </template>
        </el-table-column>
        <el-table-column label="物料编号" align="center" prop="materialCode" min-width="150px"></el-table-column>
        <el-table-column label="物料名称" align="center" prop="materialName" min-width="300px" show-overflow-tooltip/>
        <el-table-column label="订单数量" align="center" prop="applyNum"  min-width="100px"/>
        <el-table-column label="已交付数量" align="center" prop="purchaseNum"  min-width="100px"/>
        <el-table-column label="未交付数量" align="center" prop="remainingQuantity"   min-width="100px"/>
        <el-table-column label="金额" align="center" prop="purchasePrice" min-width="60px"/>
        <el-table-column label="供应商编号" align="center" prop="customerCode"  min-width="150px">
          <!-- <template slot-scope="scope">
          <span>{{ '('+scope.row.customerCode + ')' + scope.row.customerName}}</span>
        </template> -->
        </el-table-column>
        <el-table-column label="供应商名称" align="center" prop="customerName"  min-width="150px"/>
        <el-table-column label="订单日期" align="center" prop="arriveTime"  min-width="100px"/>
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
  import { listHistory, getHistory,getHistorySaleList, delHistory, addHistory, updateHistory } from "@/api/system/logistics/warehousing/history";
  import { purchaseOrderReport} from "@/api/system/purchase/order";
  export default {
    name: "PurchaseOrderReport",
    dicts: ['tb_purchase_order_type'],
    data() {
      return {
        // 日期范围
        dateRange: [],
        // 遮罩层
        loading: true,
        // 非单个禁用
        single: true,
        // 非多个禁用
        multiple: true,
        // 显示搜索条件
        showSearch: true,
        // 总条数
        total: 0,
        // 采购订单表格数据
        historyList: [],
        // 弹出层标题
        title: "",
        // 是否显示弹出层
        open: false,
        // 查询参数
        queryParams: {
          pageNum: 1,
          pageSize: 10,
          materialCode: null,
          materialName: null,
          customerCode: null,
          purchaseOrderCode: null,
          purchaseType: null,
          // 开始与结束日期的值
          dateRange: [],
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
      this.getList();
    },
    methods: {
      /** 查询采购订单报表数据 */
      getList() {
        this.loading = true;
        purchaseOrderReport(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
            this.historyList = response.rows;
            this.total = response.total;
            this.loading = false;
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
        this.queryParams.pageNum = 1;
        this.getList();
      },
      /** 重置按钮操作 */
      resetQuery() {
        this.resetForm("queryForm");
        this.dateRange = [];
        this.handleQuery();
      },
      /** 导出按钮操作 */
      handleExport() {
        this.download('/system/purchase/order/purchaseOrderReportExcel', {
          ...this.queryParams
        }, `采购报表明细_${new Date().getTime()}.xlsx`)
      }
    }
  };
  </script>
