<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="送货单号" prop="deliveryNo">
        <el-input
          v-model="queryParams.deliveryNo"
          placeholder="请输入送货单号"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="供应商NO/名称" prop="supplierCode" label-width="100px" >
        <el-input
          v-model="queryParams.supplierCode"
          placeholder="请输入包材供应商供应商NO"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="发货时间" prop="deliveryTime">
        <el-date-picker v-model="dateRange"
         value-format="yyyy-MM-dd"
         type="daterange"
         style="width: 240px"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="informationList" @selection-change="handleSelectionChange" >

      <el-table-column label="序号" align="center" type="index" />

      <el-table-column label="送货单号" align="center" prop="deliveryNo" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.deliveryNo }}</a>
        </template>
      </el-table-column>
      <el-table-column label="包材供应商NO" align="center" prop="supplierCode" />
      <el-table-column label="包材供应商名称" align="center" prop="supplierName" />
      <el-table-column label="收货产线" align="center" prop="productionLine" />
      <el-table-column label="发货时间" align="center" prop="deliveryTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.deliveryTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="是否调拨" align="center" prop="allotFlag" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.srm_form_header_information" :value="scope.row.allotFlag"/>
        </template>
        </el-table-column>
      <el-table-column label="系统来源" align="center" prop="systemSource" />
      <el-table-column label="制单时间" align="center" prop="createTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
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

    <!-- 添加或修改物料需求单对象对话框 -->
    <el-dialog center :title="title" :visible.sync="open" width="60%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="送货单NO" prop="deliveryNo" label-width="120px" >
              <el-input v-model="form.deliveryNo" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发货时间" prop="deliveryTime" label-width="120px">
              <el-date-picker clearable v-model="form.deliveryTime" type="date" value-format="yyyy-MM-dd"  disabled
                placeholder="请选择发货时间" style="width:100%">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="供应商NO" prop="supplierCode" label-width="120px">
              <el-input v-model="form.supplierCode" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="供应商名称" prop="supplierName" label-width="120px" >
              <el-input v-model="form.supplierName" disabled style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-table border :data="form.saleList"  height="500">
          <el-table-column type="expand"  @expand-change="handleExpandChange">
          <template slot-scope="scope">
            <el-table :data="scope.row.tbApiSrmFormRowInformationSubtableList" style="width: calc(100% - 47px)" class="two-list">
              <el-table-column  align="center" type="index"  width="48" ></el-table-column>
              <el-table-column prop="palletNo" label="托盘编码"></el-table-column>
              <el-table-column prop="packageQuantity" label="托盘包装数量"></el-table-column>
              <el-table-column prop="wholeFlag" label="是否整托">
                <template slot-scope="scope">
                <dict-tag :options="dict.type.shifou" :value="scope.row.wholeFlag"/>
        </template>
              </el-table-column>
            </el-table>
          </template>
              </el-table-column>
          <el-table-column label="送货单行号" align="center" key="deliveryDetailNo" prop="deliveryDetailNo" min-width="150px"
            :show-overflow-tooltip="true" />
          <el-table-column label="包材物料编码" align="center" key="itemCode" prop="itemCode" min-width="150px"
            :show-overflow-tooltip="true" />
          <el-table-column label="包材物料名称" align="center" key="itemName" prop="itemName" min-width="250px"
            :show-overflow-tooltip="true" />
            <el-table-column label="交货数量" align="center" key="itemQuantity" prop="itemQuantity" :show-overflow-tooltip="true" min-width="100px">
          </el-table-column>
        </el-table>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import { listInformation, getInformation} from "@/api/system/ewmApi/information";

export default {
  name: "SrmHeaderInformation",
    dicts: [ 'srm_form_header_information','shifou'],
  data() {
    return {
      // 遮罩层
      dateRange: [],
      loading: true,
      loadingDetail:true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 送货单接口表格数据
      informationList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        deliveryNo: null,
        allotFlag: null,
        supplierCode: null,
        supplierName: null,
        productionLine: null,
        deliveryTime: null,
        systemSource: null,
        status: null,
        companyId: null
      },
      // 表单参数
      form: {
      },
      // 表单校验
      rules: {
        deliveryNo: [
          { required: true, message: "送货单号:唯一且不重复不能为空", trigger: "blur" }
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
    handleExpandChange(row, expandedRows){
      this.$modal.msgWarning("开发中");
    },
    /** 查询送货单接口列表 */
    getList() {
      this.loading = true;
      listInformation(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.informationList = response.rows;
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
        deliveryNo: null,
        allotFlag: null,
        supplierCode: null,
        supplierName: null,
        productionLine: null,
        deliveryTime: null,
        systemSource: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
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
      this.dateRange = [];
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加送货单接口";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      this.form.deliveryNo=row.deliveryNo;
      this.form.deliveryTime=row.deliveryTime;
      this.form.supplierCode=row.supplierCode;
      this.form.supplierName=row.supplierName;
      getInformation(row.deliveryNo).then(response => {
        this.form.saleList = response.data;
        this.open = true;
        this.title = "SRM送货单详情";
      });

  }
}
};
</script>
