<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="100px">
      <el-form-item label="月度计划名称" prop="monthlyPlanNum">
        <el-input
          v-model="queryParams.monthlyPlanNum"
          placeholder="请输入月度计划名称/编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="供应商名称" prop="supplierName">
        <el-input
          v-model="queryParams.supplierName"
          placeholder="请输入供应商名称/编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="成品物料名称" prop="finishedProductItemDescribe">
        <el-input
          v-model="queryParams.finishedProductItemDescribe"
          placeholder="请输入成品物料名称/编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="包材物料名称" prop="itemName">
        <el-input
          v-model="queryParams.itemName"
          placeholder="请输入包材物料名称/编号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="创建时间">
        <el-date-picker
          v-model="dateRange"
          style="width: 200px"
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
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['system:orderBank:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>


    <el-table v-loading="loading" :data="bankList" @selection-change="handleSelectionChange">
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="SRM月度计划编号" align="center" prop="monthlyPlanNum" width="130"/>
      <el-table-column label="供应商编码" align="center" prop="supplierCode" width="100"/>
      <el-table-column label="供应商名称" align="center" prop="supplierName" width="200"/>
      <!-- <el-table-column label="成品料号" align="center" prop="finishedProductItemNo" width="100"/>
      <el-table-column label="成品物料名称" align="center" prop="finishedProductItemDescribe" width="300"/> -->
      <el-table-column label="包材物料编码" align="center" prop="itemCode" width="100"/>
      <el-table-column label="包材物料名称" align="center" prop="itemName" width="400"/>
      <el-table-column label="单位编码" align="center" prop="unitCode"  width="80"/>
      <el-table-column label="单位名称" align="center" prop="unitName"   width="80"/>
      <el-table-column label="供方分配数量" align="center" prop="quantityAllotted"  width="120"/>
      <!-- <el-table-column label="包材需求总数量" align="center" prop="totalDemand"  width="120"/> -->
      <el-table-column label="状态" align="center" prop="status" width="60" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.orderbank" :value="scope.row.status" />
        </template>
        </el-table-column>
      <el-table-column label="备注" align="center" prop="remark" :show-overflow-tooltip="true" width="100"/>
      <el-table-column label="交货日期" align="center" prop="deliveryDate" width="120">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.deliveryDate, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="创建日期" align="center" prop="createDate" width="120">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createDate, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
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
import { listBank,exportBank } from "@/api/system/sale/bank";

export default {
  name: "OrderBank",
  dicts: ['orderbank'],
  data() {
    return {
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
            // 日期范围
            dateRange: [],
      // 总条数
      total: 0,
      // 【请填写功能名称】表格数据
      bankList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        planLineNum: null,
        createDate: null,
        finishedProductItemDescribe: null,
        itemName: null,
        unitCode: null,
        status: null,
        supplierName: null,
        quantityAllotted: null,
        supplierCode: null,
        unitName: null,
        monthlyPlanNum: null,
        itemCode: null,
        finishedProductItemNo: null,
        totalDemand: null,
        deliveryDate: null,
        operator: null,
        companyId: null,
                // 开始与结束日期的值
                dateRange: [],
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        planLineNum: [
          { required: true, message: "月度计划行号不能为空", trigger: "blur" }
        ],
        delFlag: [
          { required: true, message: "删除状态不能为空", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    /** 导出按钮操作 */
    handleExport() {
      this.download('/system/sale/bankOrder/export', {
        ...this.queryParams
      }, `orderBank_${new Date().getTime()}.xlsx`)
    },
    /** 查询【请填写功能名称】列表 */
    getList() {
      this.loading = true;
      listBank(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.bankList = response.rows;
        this.total = response.total;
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
        planLineNum: null,
        createDate: null,
        remark: null,
        finishedProductItemDescribe: null,
        itemName: null,
        unitCode: null,
        status: "0",
        supplierName: null,
        quantityAllotted: null,
        supplierCode: null,
        unitName: null,
        monthlyPlanNum: null,
        createTime: null,
        itemCode: null,
        finishedProductItemNo: null,
        totalDemand: null,
        deliveryDate: null,
        operator: null,
        createBy: null,
        updateBy: null,
        updateTime: null,
        delFlag: null,
        companyId: null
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
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },

  }
};
</script>
