<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="出库单类型" prop="outType" label-width="90px">
        <el-select v-model="queryParams.outType" placeholder="出库单类型" clearable style="width: 240px">
          <el-option v-for="dict in dict.type.otherdelivery" :key="dict.value" :label="dict.label"
            :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="出库单NO" prop="stockOutCode" label-width="90px">
        <el-input
          v-model="queryParams.stockOutCode"
          placeholder="请输入出库单NO"
          clearable
          @keyup.enter.native="handleQuery"
          style="width: 240px"
        />
      </el-form-item>
      <el-form-item label="制单时间">
        <el-date-picker v-model="dateRange" style="width: 240px" value-format="yyyy-MM-dd" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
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
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          v-hasPermi="['outbound:otherDelivery:add']"
        >新增出库单</el-button>
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button
        type="primary" plain icon="el-icon-download" size="mini" @click="handleExport" disabled
          v-hasPermi="['outbound:otherDelivery:export']"
        >导出</el-button>
      </el-col> -->
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="outList" @selection-change="handleSelectionChange">
      <!-- <el-table-column type="selection" width="55" align="center" /> -->
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="出库单类型" align="center" prop="outType" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.otherdelivery" :value="scope.row.outType"/>
        </template>
        </el-table-column>

      <el-table-column label="出库单NO" align="center" prop="stockOutCode" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
            style="font-style:italic;text-decoration:underline;">{{ scope.row.stockOutCode }}</a>
        </template>
        </el-table-column>

        <el-table-column label="载具编码绑定" align="center" prop="vehicleBind" >
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="vehicleCodingBinding(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.vehicleBind }}</a>
        </template>
      </el-table-column>

      <el-table-column label="出库时间" align="center" prop="outTime" >
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.outTime, '{y}-{m}-{d} ') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="描述" align="center" prop="billDesc" />
      <el-table-column label="出库人" align="center" prop="createBy" />
      <el-table-column label="制单时间" align="center" prop="createTime" >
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

    <!-- 添加或修改出库功能对话框 -->
     <el-dialog center :title="title" :visible.sync="open" width="65%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button v-if="addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm" :loading ="disOrde">生成出库单</el-button>
          <!-- <el-button v-if="showFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitForm" disabled>保存修改</el-button> -->
          <!-- <el-button v-if="showFlag" type="primary" icon="el-icon-delete" size="mini"
            @click="handleDelete()">删除</el-button> -->
          <el-button type="primary" icon="el-icon-printer" size="mini" disabled>打印</el-button>
          <el-button type="primary" size="mini" icon="el-icon-download" disabled>数据导出</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="出库单NO" prop="stockOutCode" label-width="120px">
              <el-input v-model="form.stockOutCode" disabled style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="制单人 " prop="createBy" label-width="120px">
              <el-input v-model="form.createBy" disabled style="width:100%" />
            </el-form-item>
          </el-col>

        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="出库类型" prop="outType" label-width="120px">
              <el-select v-model="form.outType" placeholder="出库类型" clearable style="width:100%" >
                <el-option
                  v-for="dict in dict.type.otherdelivery"
                  :key="dict.value"
                  :label="dict.label"
                  :value="dict.value"
                />
              </el-select>

            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="出库日期" prop="outTime" label-width="120px">
              <el-date-picker clearable v-model="form.outTime" type="date" value-format="yyyy-MM-dd"
                placeholder="请选择出库日期" style="width:100%">
              </el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="描述" prop="billDesc" label-width="120px">
              <el-input v-model="form.billDesc" placeholder="请输入内容" resize="none" style="width:100%"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row style="margin-bottom:10px ;">
          <el-col :span="24">
            <el-button type="primary" icon="el-icon-circle-plus-outline" size="mini"
              @click="handleAddMaterial" v-if="addFlag">添加物料</el-button>
            <el-button type="primary" icon="el-icon-remove-outline" size="mini" @click="handleDelete2()" v-if="addFlag"
              :disabled="multiple1">删除物料</el-button>

          </el-col>
        </el-row>
        <el-table border :data="form.outList1" v-loading="loadingDetail" height="300" @selection-change="handMaterial1" :key="tableKey">
          <el-table-column type="selection" label="序号" width="55" align="center"  fixed="left"/>
          <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" min-width="150px"
            :show-overflow-tooltip="true" />
          <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" min-width="250px"
            :show-overflow-tooltip="true" />
          <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" min-width="150px"
            :show-overflow-tooltip="true" />
            <el-table-column label="库存数量" align="center" key="stockNum" prop="stockNum" :show-overflow-tooltip="true" min-width="100px">
          </el-table-column>
          <el-table-column label="出库数量" align="center" key="outNum" prop="outNum" :show-overflow-tooltip="true" min-width="100px">
            <template slot-scope="scope">
              <el-input v-model="scope.row.outNum" type="text" size="small" oninput="value=value.replace(/[^\d]/g,'')" :disabled="disabled"
                placeholder="请输入整数" required />
            </template>
          </el-table-column>
          <el-table-column label="出库库位"  align="center" key="outLocation" prop="outLocation" :show-overflow-tooltip="true" width="250px" >
            <template slot-scope="scope">
              <el-select v-model="scope.row.outLocation" clearable placeholder="请选择出库库位" style="width:200px" @focus="getWarehouse(scope.row)" :disabled="disabled" >
                <el-option v-for="(item) in warehouseList" :label="item" :key="item" :value="item" @click.native="handleSelectgetStockNum(scope.row)"></el-option>
              </el-select>
            </template>
          </el-table-column>
        </el-table>
      </el-form>
    </el-dialog>
    <!-- 新增页面添加物料按钮弹出框 -->
    <el-dialog center :title="titleMaterial" :visible.sync="openMaterial" width="65%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancelMaterial" @submit.native.prevent>
      <el-form :model="queryParamsMaterialCode" size="small" :inline="true" v-show="showSearch">
        <el-form-item>
          <el-button type="primary" @click="submitFormMaterial" size="mini" icon="el-icon-circle-check"
            :disabled="multiple2">确 定 </el-button>
        </el-form-item>
        <el-form-item label="物料名称:" prop="materialName">
          <el-input v-model="queryParamsMaterialCode.materialName" placeholder="物料NO/物料名称" clearable
            @keyup.enter.native="handleQueryMaterial" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryMaterial">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryMaterial">重置</el-button>
        </el-form-item>

      </el-form>
      <el-table border :data="materialList" v-loading="loadingTable" @selection-change="handMaterial2" height="480" :key="tableKey1" :row-key="getrowkeys"  ref="table">
        <el-table-column type="selection" label="序号" width="55" align="center" :reserve-selection="true" fixed="left"/>
          <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" min-width="150px"
            :show-overflow-tooltip="true" />
          <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" min-width="250px"
            :show-overflow-tooltip="true" />
          <el-table-column label="规格型号" align="center" key="materialSpecification" prop="materialSpecification" min-width="150px"
            :show-overflow-tooltip="true" />
            <el-table-column label="库存数量" align="center" key="stockNum" prop="stockNum" :show-overflow-tooltip="true" min-width="100px">
          </el-table-column>
          <el-table-column label="出库数量" align="center" key="outNum" prop="outNum" :show-overflow-tooltip="true" min-width="100px">
            <template slot-scope="scope">
              <el-input v-model="scope.row.outNum" type="text" size="small" oninput="value=value.replace(/[^\d]/g,'')"
                placeholder="请输入整数" maxLength = '10' required />
            </template>
          </el-table-column>
          <el-table-column label="出库库位"  align="center" key="outLocation" prop="outLocation" :show-overflow-tooltip="true" min-width="250px" >
            <template slot-scope="scope">
              <el-select v-model="scope.row.outLocation" filterable clearable placeholder="请选择出库库位" style="width:200px" @focus="getWarehouse(scope.row)" >
                <el-option v-for="(item) in warehouseList" :label="item" :key="item" :value="item" @click.native="handleSelectgetStockNum(scope.row)"></el-option>
              </el-select>
            </template>
          </el-table-column>
      </el-table>
      <pagination v-show="totalMaterial > 0" :total="totalMaterial" :page.sync="queryParamsMaterialCode.pageNum"
        :limit.sync="queryParamsMaterialCode.pageSize" @pagination="getpage" />
      </el-dialog>


      <!------------------------------------------------------------------ 绑定编码对话框 ---------------------------------------------------------->
      <el-dialog center :title="titleVehcile" :visible.sync="openVehcile"  width="50%" append-to-body align="center" :close-on-click-modal ="false" @close="cancelvehicle" @submit.native.prevent>
      <el-form :model="queryParamsVehicle"  size="small" :inline="true" v-show="showSearch"  >
        <el-form-item label="物料编码" prop="materialCode" >
          <el-select v-model="queryParamsVehicle.materialCode" clearable placeholder="物料编码" filterable style="width:300px">
                <el-option v-for="(item) in materialCodeList" :label="item" :key="item" :value="item"></el-option>
              </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryVehicle">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryVehicle">重置</el-button>
        <el-button type="primary" plain icon="el-icon-upload2" size="mini" @click="handleImport">导入</el-button>
        </el-form-item>
        <el-form-item label="绑定数量" prop="vehicleBind">
            <el-input  v-model="vehicleBindNum" type="text" size="small"  placeholder="绑定数量" required  disabled />
      </el-form-item>
      </el-form>
      <el-table border :data="vehiclelList" :loading="loadingTable4" @selection-change="handVehicle" height="500" :row-key="getrowkeys" ref="material_table_ref">
        <el-table-column type="selection" label="序号" width="100" align="center"   :reserve-selection="true"/>
        <el-table-column label="物料NO" align="center" key="materialCode" prop="materialCode" :show-overflow-tooltip="true" />
        <el-table-column label="物料名称" align="center" key="materialName" prop="materialName" :show-overflow-tooltip="true"/>
        <el-table-column label="载具编码" align="center" key="vehicleCode" prop="vehicleCode"  :show-overflow-tooltip="true" />
      </el-table>
      <pagination
        v-show="totalMaterial>0"
        :total="totalMaterial"
        :page.sync="queryParamsVehicle.pageNum"
        :limit.sync="queryParamsVehicle.pageSize"
        @pagination="handleSelectionChangeVehilce"
      />
    </el-dialog>
<!-- 数据导入对话框 -->
<el-dialog :title="upload.title" :visible.sync="upload.open" width="400px" append-to-body>
      <el-upload ref="upload" :limit="1" accept=".xlsx, .xls" :headers="upload.headers"
                 :action="upload.url + '?updateSupport=' + upload.updateSupport +'&batchNumber=' + upload.batchNumber +'&bindType=' + upload.bindType" :disabled="upload.isUploading"
                 :on-progress="handleFileUploadProgress" :on-success="handleFileSuccess" :auto-upload="false" drag>
        <i class="el-icon-upload"></i>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <div class="el-upload__tip text-center" slot="tip">
          <div class="el-upload__tip" slot="tip">
            <el-checkbox v-model="upload.updateSupport" checked onclick="return false" /> 是否更新已经存在的数据
          </div>
          <span>仅允许导入xls、xlsx格式文件。</span>
          <el-link type="primary" :underline="false" style="font-size:12px;vertical-align: baseline;"
                   @click="exportTemplate">下载模板</el-link>
        </div>
      </el-upload>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitFileForm">确 定</el-button>
        <el-button @click="cancelFiles">取 消</el-button>
      </div>
    </el-dialog>



  </div>
</template>

<script>
import { listOut, getOut, delOut, addOut, updateOut,getOutNo ,getStockNum} from "@/api/system/logistics/outbound/otherDelivery";
import { listWarehouse2} from "@/api/system/warehouse";
import {SelectionChangeMaterial } from "@/api/system/sale/demand";
import {getStatistics } from "@/api/system/webSocket";
import {getListAll } from "@/api/system/vehicle";
import {getBindList } from "@/api/system/logistics/warehousing/stockin";
import { getToken } from "@/utils/auth";
export default {
  name: "OtherDelivery",
  dicts: ['otherdelivery'],
  data() {
    return {
      pagelist:[],
      disabled:false,
      tableKey1: 0,
      tableKey: 0,
      materialList: [],
      disOrde: false,
      // 非多个禁用
      multiple2: true,
      multiple1: true,
      // 是否显示新增页面添加物料弹出层
      openMaterial: false,
      // 新增页面添加物料弹出层标题
      titleMaterial: "",
      // 出库功能表格数据
      outList: [],
      //新增页面添加物料弹出库总条数
      totalMaterial: 0,
      warehouseList: [],
      currentDataId: null,
      addFlag: false,
      showFlag: false,
      dateRange: [],

      titleVehcile: "",
      openVehcile:false,
      loadingTable4:true,
      vehiclelList: [],
      //绑定数量（15/20）
      vehicleBindNum: "",
      materialCodeList: [],



      // 遮罩层
      loadingTable: true,
      loadingDetail: true,
      /////////////
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        stockOutCode: null,
        outType: null,
        refTableName: null,
        refTableCode: null,
        outUserid: null,
        outLocation: null,
        outTime: null,
        billStatus: null,
        billDesc: null,
        status: null,
        companyId: null,
        materialCode:null,
        stockLocation:null
      },
      //新增页面添加物料弹出库参数
      queryParamsMaterialCode: {
        pageNum: 1,
        pageSize: 10,
        customerCode: null,
        customerName: null,
        materialCode: null,
        materialName: null,
        customerType: null,
      },
      //绑定载具编码参数
      queryParamsVehicle:{
        pageNum: 1,
        pageSize: 10,
        materialCode:null,
        batchNumber: null,
        bindType: "2",
      },


      upload: {
        // 是否显示弹出层（用户导入）
        open: false,
        // 弹出层标题（用户导入）
        title: "",
        batchNumber:"",
        bindType:"",
        // 是否禁用上传
        isUploading: false,
        // 是否更新已经存在的用户数据
        updateSupport: 1,
        // 设置上传的请求头部
        headers: { Authorization: "Bearer " + getToken() },
        // 上传的地址
        url: process.env.VUE_APP_BASE_API + "/system/bind/other/importData"
      },

      // 表单参数
      form: {},
      // 表单校验
      rules: { outType: [
          { required: true, message: "出库类型不能为空", trigger: "blur" }
        ],
        outLocation: [
          { required: true, message: "出库库位不能为空", trigger: "blur" }
        ],
        outTime: [
          { required: true, message: "请选择出库时间不能为空", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    getrowkeys(row) {
    return row.id
},
    /** 查询出库功能列表 */
    getList() {
      this.loading = true;
      listOut(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.outList = response.rows;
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
        stockOutCode: null,
        outType: null,
        refTableName: null,
        refTableCode: null,
        outUserid: null,
        outLocation: null,
        outTime: null,
        billStatus: "0",
        billDesc: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        outList1:[],
        multipleSelection:[],
        multipleSelection2:[],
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
      this.disabled = false;
      this.addFlag = true;
      this.showFlag = false;
      this.reset();
      this.open = true;
      this.title = "生成其他出库单";
      this.handgetOutNo();
      this.loadingDetail = true;
      this.loadingDetail = false;
    },


    //新增页面的所有方法

    //回显下一个会生成的订单编号和制单人
    handgetOutNo() {
      this.form.stockOutCode = '自动生成';
      // getOutNo().then(response => {
      //   this.form.stockOutCode = response.data.stockOutCode;
      //   this.form.createBy = response.data.createBy;
      // });
    },


    vehicleCodingBinding(row){
      this.reset();
      getBindList(row.stockOutCode,"2").then(res =>{
          for (let i = 0; i < res.data.length; i++) {
          this.materialCodeList.push("(" + res.data[i].materialName + ")" + res.data[i].materialCode);
        }
        this.queryParamsVehicle.batchNumber = row.stockOutCode;
      });

      this.upload.batchNumber = row.stockOutCode;
      this.upload.bindType = row.outType;
      this.openVehcile = true;
      this.titleVehcile = "绑定载具编码详情";
    },

    //关闭绑定编码界面
    cancelvehicle(){
      this.openVehcile = false;
      this.queryParamsVehicle.materialCode = "";
      this.materialCodeList = [];
      this.vehiclelList = [];
      this.vehicleBindNum = "";
    },
    //查询绑定数据
    handleQueryVehicle(){
      this.queryParamsVehicle.pageNum = 1;
      this.handleSelectionChangeVehilce();
    },
        // 查询绑定中的loaing中的数据信息
    handleSelectionChangeVehilce(){
      this.loadingTable4 = true;
      getListAll(this.queryParamsVehicle).then(res =>{
        this.vehiclelList = res.rows;
        this.vehicleBindNum = res.rows[0].vehicleBind;
      });

      this.loadingTable4 = false;
    },
    handVehicle(){

    },

    /** 重置绑定表格按钮操作 */
    resetQueryVehicle(){
      this.$nextTick(()=>{
        this.$refs.material_table_ref.clearSelection(); //清除之前的选中状态
      })
      this.queryParamsVehicle.materialCode = "";
      this.vehiclelList = [];
      this.vehicleBindNum = "";
    },

 /** 导入按钮操作 */
 handleImport() {
      this.upload.title = "载具编码数据导入";
      this.upload.open = true;
    },

    /** 下载模板操作 */
    exportTemplate() {
          this.download('system/bind/other/exportTemplate', {
        }, `载具编码数据模版_${new Date().getTime()}.xlsx`)
    },
    // 文件上传中处理
    handleFileUploadProgress(event, file, fileList) {
      this.upload.isUploading = true;
    },
    // 文件上传成功处理
    handleFileSuccess(response, file, fileList) {
      this.upload.open = false;
      this.upload.isUploading = false;
      this.$refs.upload.clearFiles();
      this.$alert("<div style='overflow: auto;overflow-x: hidden;max-height: 70vh;padding: 10px 20px 0;'>" + response.msg + "</div>", "导入结果", { dangerouslyUseHTMLString: true });
      this.getList();
    },
    // 提交上传文件
    submitFileForm() {
      this.$refs.upload.submit();
    },
    //取消清除文件
    cancelFiles(){
      this.upload.open = false;
      this.$refs.upload.clearFiles();
    },


    //新增页面表格数据多选框内容
    handMaterial1(selection) {
      this.form.multipleSelection = selection;
      this.multiple1 = !selection.length
    },
    //新增页面添加物料操作按钮
    handleAddMaterial() {
      this.openMaterial = true;
      this.titleMaterial = "添加物料";
      this.handleSelectionChangeMaterial();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
   //提交功能验证
   validateTableData2() {
      if (this.form.outList1.length == 0) {
        this.$modal.msgError("不能没有物料数据");
        return false;
      } else {
        for (var i = 0; i < this.form.outList1.length; i++) {
          if (this.form.outList1[i].stockNum == null || this.form.outList1[i].stockNum == '') {
            this.$modal.msgError("请填写出库数量,操作失败");
            return false;
          }
          if (this.form.outList1[i].outLocation == null || this.form.outList1[i].outLocation == '') {
            this.$modal.msgError("请选择库位,操作失败");
            return false;
          }
          let index1 = null;
          let index2 = null;
          for (var j = 0; j < this.form.outList1[i].outLocation.length; j++) {
            if (this.form.outList1[i].outLocation[j] == ')') {
              index2 = j;
            }
            if (this.form.outList1[i].outLocation[j] == '(') {
              index1 = j;
            }
          }
          this.form.outList1[i].outLocation = this.form.outList1[i].outLocation.slice(index1 + 1, index2);

        }

        return true;
      }
    },

//////////////////////////////////
    //添加物料弹出库所有方法
    /** 查询库位下拉框列表 */
    getWarehouse(row) {
      this.warehouseList=[];
      this.queryParamsMaterialCode.materialCode=row.materialCode;
      listWarehouse2(this.queryParamsMaterialCode).then(response => {
        for (let a = 0; a < response.data.length; a++) {
          if(response.data[a].topName==='共缘库房' && response.data[a].warehouseName!='ZT.01.01' && response.data[a].warehouseName!='GDZC.01.01' ){
            this.warehouseList.push(response.data[a].topName+"/"+response.data[a].parentName+"("+response.data[a].warehouseName+")")
          }
          // this.warehouseList.push(response.data[a].topName+"/"+response.data[a].parentName+"("+response.data[a].warehouseName+")")
        }

      });
    },
    handleSelectgetStockNum(row){
      let index1 = null;
      let index2 = null;
      for (var i = 0; i < row.outLocation.length; i++) {
        if ( row.outLocation[i] == ')') {
          index2 = i;
        }
        if ( row.outLocation[i] == '(') {
          index1 = i;
        }
      }
      this.queryParams.stockLocation = row.outLocation.slice(index1+1, index2);
      this.queryParams.materialCode = row.materialCode;
      getStockNum(this.queryParams).then(response => {
          for(let a=0;a<this.materialList.length;a++){
              if(this.materialList[a].materialCode==response.data.materialCode){
                  //实时刷新数据
                this.$set(this.materialList[a], "stockNum", response.data.stockNum);
              }
          }
      });
    },


    //取消
    cancelMaterial() {
      this.openMaterial = false;
      this.queryParamsMaterialCode.materialName = "";
      this.queryParamsMaterialCode.pageNum = 1;
    },
    //新增页面添加物料按钮表格数据多选框状态改变
    handMaterial2(selection) {
      this.form.multipleSelection2 = selection;
      this.multiple2 = !selection.length
    },
    /** 记录分页之前的数据 */
    getpage(){
      if(this.pagelist.length===0){
        this.pagelist=this.materialList
      }else {
        this.materialList.forEach(item=>{
        let num = 0
          this.pagelist.some(val =>{
          num++
            if(val.id===item.id){
                val=item
            }else if(num===this.pagelist.length){
              this.pagelist.push(Object.assign({},item))
            }
          })
        })
      }

      var ids = [];
      for (var i = 0; i < this.form.outList1.length; i++) {
        ids.push(this.form.outList1[i].id)
      }
      this.queryParamsMaterialCode.ids = ids + '';
      this.loadingTable = true;
      SelectionChangeMaterial(this.queryParamsMaterialCode).then(response => {
        this.materialList = response.rows;
        this.totalMaterial = response.total;
        this.loadingTable = false;
         for(let c =0 ;c<this.materialList.length;c++){
            for(let d =0 ;d<this.pagelist.length;d++){
                     if(this.materialList[c].id===this.pagelist[d].id){
                        this.materialList[c]=this.pagelist[d]
                     }
              }
         }
       });
    },
    // 查询新增页面添加物料按钮表格中的数据
    handleSelectionChangeMaterial() {
      this.pagelist=[];
      var ids = [];
      for (var i = 0; i < this.form.outList1.length; i++) {
        ids.push(this.form.outList1[i].id)
      }
      this.queryParamsMaterialCode.ids = ids + '';
      this.loadingTable = true;
      SelectionChangeMaterial(this.queryParamsMaterialCode).then(response => {
        this.materialList = response.rows;
        this.totalMaterial = response.total;
        this.loadingTable = false;
      });
    },
    //查询新增页面添加物料按钮表格搜索
    handleQueryMaterial() {
      this.queryParamsMaterialCode.pageNum = 1;
      this.handleSelectionChangeMaterial();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    /** 重置新增页面添加物料按钮表格 */
    resetQueryMaterial() {
      this.queryParamsMaterialCode.materialName = "";
      this.handleQueryMaterial();
    },
        /** 新增页面添加物料按钮表格确定按钮 */
        submitFormMaterial() {
      if (!this.validateTableData()) {
        return;
      };
      for (var i = 0; i < this.form.multipleSelection2.length; i++) {
        this.form.outList1.push(this.form.multipleSelection2[i]);

      }
      this.$modal.msgSuccess("添加物料成功");
      this.queryParamsMaterialCode.materialName = "";
      this.queryParamsMaterialCode.pageNum = 1;
      this.form.multipleSelection2 = [];
      this.openMaterial = false;
    },
       /** 验证添加物料按钮表格数据完整性 */
       validateTableData() {
      for (var i = 0; i < this.form.multipleSelection2.length; i++) {
        if (this.form.multipleSelection2[i].outNum == null || this.form.multipleSelection2[i].outNum == '') {
          this.$modal.msgError("请填写出库数量,操作失败");
          return false;
        }
        if(this.form.multipleSelection2[i].outLocation == null || this.form.multipleSelection2[i].outLocation == ''){
          this.$modal.msgError("请选择库位,操作失败");
          return false;
        }

        if(parseInt(this.form.multipleSelection2[i].outNum)>parseInt(this.form.multipleSelection2[i].stockNum )  ){
          this.$modal.msgError("出库数量大于库存数量");
          return false;
        }
      }
      return true;
    },

    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      this.disabled = true;
      this.addFlag = false;
      this.showFlag = true;
      const id = row.id || this.ids
      this.currentDataId = id;
      this.open = true;
      this.title = "出库单详细信息展示";
      getOut(id).then(response => {
        this.form = response.data;
        this.loadingDetail = true;
        this.form.outList1 = response.data.tbStockOutDetails;
        for(let a =0;a< response.data.tbStockOutDetails.length;a++){
          for(let b =0;b< response.data.tbWarehouses.length;b++){
          if(response.data.tbStockOutDetails[a].outLocation ==response.data.tbWarehouses[b].warehouseName ){
            response.data.tbStockOutDetails[a].outLocation =response.data.tbWarehouses[b].topName+"/"+response.data.tbWarehouses[b].parentName+"("+response.data.tbWarehouses[b].warehouseName+")"
          }
        }
        }
        this.loadingDetail = false;
      });
    },

    /** 提交按钮 */
    submitForm() {
      this.disOrde = true;
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateOut(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.disOrde = false;
              this.open = false;
              this.getList();
              getStatistics().then(response => {
		        	});
            }).catch(msgError =>{
              this.disOrde = false;
            });
          } else {
            if (!this.validateTableData2()) {
              this.disOrde = false;
              return;
            }
            addOut(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.disOrde = false;
              this.open = false;
              this.getList();
              getStatistics().then(response => {
		      	});
            }).catch(msgError =>{
              this.disOrde = false;
            });
          }
        }else{
          this.disOrde = false;
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = row.id || this.ids;
      this.$modal.confirm('是否确认删除').then(function() {
        return delOut(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("操作成功");
      }).catch(() => {});
    },
        /** 新增页面表格删除按钮操作 */
     handleDelete2() {
      this.loadingDetail = true;
      var newArr = this.form.outList1.filter((v) => this.form.multipleSelection.every((val) => val.materialCode != v.materialCode));
      this.$modal.msgSuccess("操作成功");
      this.form.outList1 = newArr;
      this.loadingDetail = false;
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('ccgoy/out/export', {
        ...this.queryParams
      }, `out_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
