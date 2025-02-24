<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="80px">

<!--      <el-form-item label="上级物料CODE" prop="parentMaterialCode"  label-width="150px" >-->
<!--        <el-input-->
<!--          v-model="queryParams.parentMaterialCode"-->
<!--          placeholder="请输入上级物料CODE"-->
<!--          clearable-->
<!--          @keyup.enter.native="handleQuery"-->
<!--        />-->
<!--      </el-form-item>-->
      <!-- <el-form-item label="BOM类型" prop="materialType" >
        <el-select
          v-model="queryParams.materialType"
          placeholder="BOM类型"
          clearable
          style="width: 240px">
          <el-option
            v-for="dict in dict.type.tb_material_bom_type"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"/>
        </el-select>
      </el-form-item> -->

      <el-form-item label="物料NO" prop="materialCode" >
        <el-input
          v-model="queryParams.materialCode"
          placeholder="请输入物料NO"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="物料名字" prop="materialName" label-width="100px">
        <el-input
          v-model="queryParams.materialName"
          placeholder="请输入物料名字"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <!-- <el-form-item label="有效期-开始" prop="expireStart">
        <el-date-picker clearable
          v-model="queryParams.expireStart"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="请选择有效期-开始">
        </el-date-picker>
      </el-form-item>
      <el-form-item label="有效期-结束" prop="expireEnd">
        <el-date-picker clearable
          v-model="queryParams.expireEnd"
          type="date"
          value-format="yyyy-MM-dd"
          placeholder="请选择有效期-结束">
        </el-date-picker>
      </el-form-item> -->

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
          v-hasPermi="['system:bom:add']"
        >新增</el-button>
      </el-col>
      <!-- <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-edit"
          size="mini"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['system:bom:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['system:bom:remove']"
        >删除</el-button>
      </el-col> -->
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['system:bom:export']"
        >导出</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
        type="primary"
          plain
          icon="el-icon-sort"
          size="mini"
          @click="toggleExpandAll"
        >展开/折叠</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="bomList" @selection-change="handleSelectionChange"
    v-if="refreshTable"
      row-key="id"
      :default-expand-all="isExpandAll"
      :tree-props="{children: 'children', hasChildren: 'hasChildren'}">
      <!-- <el-table-column type="selection" width="55" align="center" /> -->
<!--      <el-table-column label="主键ID" align="center" prop="id" />-->
      <!-- <el-table-column label="序号" align="center" type="index" /> -->
<!--      <el-table-column label="物料类型" align="center" prop="materialType" />-->
      <el-table-column label="" width="50">
      </el-table-column>
      <el-table-column label="BOM类型" align="center" prop="materialBomType" >
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_material_bom_type" :value="scope.row.materialBomType"/>
        </template>
      </el-table-column>

<!--      <el-table-column label="上级ID" align="center" prop="parentId" />-->
<!--      <el-table-column label="上级物料CODE" align="center" prop="parentMaterialCode" />-->
<!--      <el-table-column label="ID全路径" align="center" prop="idPath" />-->
      <el-table-column label="物料NO" align="center" prop="materialCode" />
      <el-table-column label="物料名字" align="center" prop="materialName"  width="220px"/>
      <el-table-column label="BOM版本" align="center" prop="bomVersion" />
      <el-table-column label="有效期-开始" align="center" prop="expireStart" >
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.expireStart, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="有效期-结束" align="center" prop="expireEnd" >
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.expireEnd, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="BOM描述" align="center" prop="bomDesc" />

      <el-table-column label="状态" align="center" prop="status">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.sys_normal_disable" :value="scope.row.status"/>
        </template>
      </el-table-column>

      <!-- <el-table-column label="备注" align="center" prop="remark" /> -->
      <!-- <el-table-column label="所属公司ID" align="center" prop="companyId" /> -->
      <el-table-column label="操作" align="center" class-name="small-padding fixed-width">
        <template slot-scope="scope">
          <el-button
            size="mini"
            type="text"
            icon="el-icon-edit"
            @click="handleUpdate(scope.row)"
            v-hasPermi="['system:bom:edit']"
          >修改</el-button>
          <!-- <el-button
            size="mini"
            type="text"
            icon="el-icon-delete"
            @click="handleDelete(scope.row)"
            v-hasPermi="['system:bom:remove']"
          >删除</el-button> -->
        </template>
      </el-table-column>
    </el-table>

    <!-- 添加或修改物料bom对话框 -->
    <el-dialog center :title="title" :visible.sync="open" width="800px" append-to-body @close="cancel">
      <el-row>
        <el-col :span="24" align="left">
          <el-button type="primary" @click="submitForm">确 定</el-button>
           <el-button @click="cancel">取 消</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="120px">
        <el-row>
          <el-col :span="24" >
            <el-form-item label="上级节点" prop="parentId" >
              <treeselect v-model="form.parentId" :options="bomOptions" :normalizer="normalizer" placeholder="选择上级节点" >
              </treeselect>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="BOM类型" prop="materialBomType">
           <el-select
            v-model="form.materialBomType"
            placeholder="BOM类型"
            clearable
          >
            <el-option
              v-for="dict in dict.type.tb_material_bom_type"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select>
        </el-form-item>
          </el-col>
          <el-col :span="12" >
        <el-form-item label="物料NO" prop="materialCode" >
          <el-select v-model="form.materialCode" clearable placeholder="请选择物料NO"  filterable   >
            <el-option

                  v-for="item in bomListCode"
                  :label="item.materialCode"
                  :key="item.materialCode"
                  :value="item.materialCode"
                ></el-option>
          </el-select>
        </el-form-item>
      </el-col>
      </el-row>
        <!-- <el-form-item label="BOM版本" prop="bomVersion">
          <el-input v-model="form.bomVersion" placeholder="请输入BOM版本" />
        </el-form-item> -->
        <el-row>
          <el-col :span="12" >
        <el-form-item label="生效时间" prop="dateRange">
          <el-date-picker
            v-model="form.dateRange"
            style="width: 240px"
            value-format="yyyy-MM-dd"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
          ></el-date-picker>
        </el-form-item>
        </el-col>
        <el-col  :span="12">
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio
              v-for="dict in dict.type.sys_normal_disable"
              :key="dict.value"
              :label="dict.value"
            >{{dict.label}}</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-col>
      </el-row>
        <el-form-item label="BOM描述" prop="bomDesc">
          <el-input v-model="form.bomDesc" type="text" placeholder="请输入内容"  resize="none"/>
        </el-form-item>
        <!-- <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入内容" />
        </el-form-item> -->
      </el-form>
      <!-- <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitForm">确 定</el-button>
        <el-button @click="cancel">取 消</el-button>
      </div> -->
    </el-dialog>
  </div>
</template>

<script>
import { listBom, getBom, delBom, addBom, updateBom,listCode } from "@/api/system/bom";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
export default {
  name: "Bom",
  dicts: ['sys_normal_disable','tb_material_bom_type'],
  components: { Treeselect },
  data() {
       const validatorDate = (rule, value, callback) => {
       return value !== '' ? callback() : callback(new Error(rule.message));};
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
      //开始与结束日期的值
      dateRange: [],
       // 部门树选项
      bomOptions: [],
      // 总条数
      total: 0,
      // 物料bom表格数据
      bomList: [],
      bomListCode:[],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 是否展开，默认全部展开
      isExpandAll: false,
      // 重新渲染表格状态
          refreshTable: true,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        parentId: null,
        parentMaterialCode: null,
        materialCode: null,
        materialName: null,
        materialBomType:null,
        // dateRange:null,
        expireStart: null,
        expireEnd: null,
        bomDesc: null,
        status: null,
        companyId: null
      },
      // 表单参数
      form: {
        materialTypeName:null,
        expireStart: null,
        expireEnd: null,
        dateRange:[]
      },


      // 表单校验
      rules: {
        delFlag: [
          { required: true, message: "删除状态不能为空", trigger: "blur" }
        ],
        materialCode: [
          { required: true, message: "请选择物料NO", trigger: "blur" }
        ],
        materialBomType: [
          { required: true, message: "请选择物料类型", trigger: "blur" }
        ],
         dateRange: [
          {required:true, message:"请选择有效期", validator: this.validatorDate } ],
          parentId: [
          { required: true, message: "请选择上级节点", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();

  },
  methods: {
    /** 查询物料bom列表 */
    getList() {
      this.loading = true;
      listBom(this.queryParams).then(response => {
        this.bomList= this.handleTree(response.data,"id");
        // this.bomListCode = response.data;
        this.loading = false;
      });
    },
        /** 查询菜单下拉树结构 */
    getTreeselect() {
      listBom().then(response => {
        for(let i = 0; response.data.length > i ; i++ ){
            response.data[i].materialTypeName = response.data[i].materialTypeName + "("+response.data[i].materialCode+")"+response.data[i].materialName;
        }
        this.bomOptions = [];
        let bomList = { id: 0, parentId: null, materialTypeName: 'ROOT', children: [] };
        let whTree = this.handleTree(response.data, "id");
        bomList.children = whTree;
        this.bomOptions.push(bomList);

      });
    },
     /** 转换仓库数据结构 */
     normalizer(node) {
      if (node.children && !node.children.length) {
        delete node.children;
      }
      return {
        id: node.id,
        label: node.materialTypeName,
        children: node.children
      };
    },
        /** 展开/折叠操作 */
        toggleExpandAll() {
      this.refreshTable = false;
      this.isExpandAll = !this.isExpandAll;
      this.$nextTick(() => {
        this.refreshTable = true;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
      this.bomOptions=[];
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        materialBomType: null,
        parentId: null,
        parentMaterialCode: null,
        idPath: null,
        materialCode: null,
        bomVersion: null,
        expireStart: null,
        expireEnd: null,
        bomDesc: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        materialName: null,
        materialTypeName:null,
        dateRange:[]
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
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd(row) {
      listCode().then(response => {
         this.bomListCode = response.data;
      });
      this.dateRange = [];
      this.getTreeselect();
      this.reset();
      if (row != undefined) {
        this.form.parentId = row.id;
      }
      this.open = true;
      this.title = "添加物料bom";

    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      listCode().then(response => {
         this.bomListCode = response.data;
      });
      this.getTreeselect();
      this.reset();
      const id = row.id || this.ids
      getBom(id).then(response => {
        this.form = response.data;
        // this.dateRange[0] = this.form.expireStart;
        // this.dateRange[1] = this.form.expireEnd;
       this.$set(this.form,  'dateRange',  [this.form.expireStart,this.form.expireEnd])
        // this.$set(this.form.dateRange,  0,  this.form.expireStart)
        // this.$set(this.form.dateRange,  1,  this.form.expireEnd)
        this.open = true;
        this.title = "修改物料bom";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            this.form.expireStart = this.form.dateRange[0];
            this.form.expireEnd = this.form.dateRange[1];
            updateBom(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            this.form.expireStart = this.form.dateRange[0];
            this.form.expireEnd = this.form.dateRange[1];
            
            addBom(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      if(row.id != null){
        var arr = [row.id]
      }
      const ids = arr || this.ids;
      this.$modal.confirm('是否确认删除').then(function() {
        return delBom(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('system/sys/bom/export', {
        ...this.queryParams
      }, `bom_${new Date().getTime()}.xlsx`)
    }
  }
};
</script>
